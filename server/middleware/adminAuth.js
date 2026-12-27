import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

// Verifies an admin JWT ({ adminId }) and ensures the admin still exists.
// User tokens ({ userId }) are rejected so admin endpoints can never be
// accessed with a regular account's bearer token.
export default async function adminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.adminId) {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    const admin = await Admin.findById(decoded.adminId).select("_id role isActive");
    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: "Admin not found",
      });
    }

    req.adminId = admin._id;
    req.admin = admin;
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
