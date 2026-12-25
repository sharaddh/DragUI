import express from "express";

import {
  registerAdmin,
  loginAdmin,
  getProfile,
} from "../controllers/adminAuthController.js";

import adminAuth from "../middleware/adminAuth.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/register", authLimiter, registerAdmin);
router.post("/login", authLimiter, loginAdmin);
router.get("/profile", adminAuth, getProfile);

export default router;
