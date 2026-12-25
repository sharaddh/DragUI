import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Admin from "../models/Admin.js";

// Accepts either a user JWT ({ userId }) or an admin JWT ({ adminId }).
export default async function anyAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.adminId) {
      const admin = await Admin.findById(decoded.adminId).select("_id");
      if (!admin) {
        return res.status(401).json({ success: false, message: "Admin not found" });
      }
      req.adminId = decoded.adminId;
      return next();
    }

    if (decoded.userId) {
      const user = await User.findById(decoded.userId).select("_id");
      if (!user) {
        return res.status(401).json({ success: false, message: "User not found" });
      }
      req.userId = user._id;
      return next();
    }

    return res.status(401).json({ success: false, message: "Invalid token payload" });
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }
}
