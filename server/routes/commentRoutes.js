import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import { createComment, getComments } from "../controllers/commentController.js";

const router = express.Router();

router.post("/", adminAuth, createComment);
router.get("/:id", adminAuth, getComments);

export default router;
