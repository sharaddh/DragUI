import Admin from "../models/Admin.js";
import jwt from "jsonwebtoken";

const generateToken = (id) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ adminId: id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const serializeAdmin = (admin) => {
  const safe = typeof admin.toJSON === "function" ? admin.toJSON() : { ...admin };
  delete safe.password;
  delete safe.__v;
  return safe;
};

export const registerAdmin = async (req, res) => {
  try {
    const { adminId, password, email } = req.body || {};
    const setupKey = req.headers["x-admin-setup-key"] || req.body?.setupKey;

    const configuredKey = process.env.ADMIN_SETUP_KEY;
    const count = process.env.NODE_ENV === "production" ? null : await Admin.countDocuments();

    if ((count === null || count > 0 || configuredKey) && (!configuredKey || setupKey !== configuredKey)) {
      return res.status(403).json({
        success: false,
        message: "Admin registration requires a valid setup key.",
      });
    }

    if (!adminId || !password || !email) {
      return res.status(400).json({
        success: false,
        message: "adminId, email and password are required",
      });
    }
    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: "Admin password must be at least 8 characters",
      });
    }

    const exists = await Admin.findOne({
      $or: [{ adminId }, { email: String(email).toLowerCase() }],
    });
    if (exists) {
      return res.status(400).json({
        success: false,
        message: "Admin already exists",
      });
    }

    const adminCount = count ?? await Admin.countDocuments();
    const created = await Admin.create({
      adminId,
      password,
      email: String(email).toLowerCase(),
      role: adminCount === 0 ? "super_admin" : "admin",
    });

    res.status(201).json({
      success: true,
      token: generateToken(created._id),
      admin: serializeAdmin(created),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const loginAdmin = async (req, res) => {
  try {
    const { adminId, password } = req.body || {};

    if (!adminId || !password) {
      return res.status(400).json({
        success: false,
        message: "Admin ID and password are required",
      });
    }

    const admin = await Admin.findOne({ adminId }).select("+password");
    if (!admin || !admin.password) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const match = await admin.comparePassword(password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    admin.lastLogin = new Date();
    await admin.save();

    res.json({
      success: true,
      token: generateToken(admin._id),
      admin: serializeAdmin(admin),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.adminId).select("-password");
    if (!admin) {
      return res.status(404).json({ success: false, message: "Admin not found" });
    }
    res.json({
      success: true,
      admin: serializeAdmin(admin),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
