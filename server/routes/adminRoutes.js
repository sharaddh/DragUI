import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import { dashboard } from "../controllers/adminController.js";

const router = express.Router();

router.get("/dashboard", adminAuth, dashboard);

export default router;
