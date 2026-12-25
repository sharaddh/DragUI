import express from "express";
import * as cliController from "../controllers/cliController.js";
import optionalAuth from "../middleware/optionalAuth.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

/*
POST /api/cli/publish (admin only)
*/
router.post(
  "/publish",
  adminAuth,
  cliController.publishPackage
);

/*
GET /api/cli/pull/:projectId (owner or public project)
*/
router.get(
  "/pull/:projectId",
  optionalAuth,
  cliController.pullProject
);

export default router;
