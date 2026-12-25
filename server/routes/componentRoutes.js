import express from "express";
import adminAuth from "../middleware/adminAuth.js";
import {
  lockComponent,
  unlockComponent,
} from "../controllers/componentLockController.js";
import * as componentController from "../controllers/componentController.js";

const router = express.Router();

router.post("/", adminAuth, componentController.create);
router.get("/", adminAuth, componentController.getAll);
router.get("/search", adminAuth, componentController.search);

router.get("/:id", adminAuth, componentController.getById);
router.put("/:id", adminAuth, componentController.update);
router.patch("/:id", adminAuth, componentController.update);
router.delete("/:id", adminAuth, componentController.remove);

router.post("/:id/clone", adminAuth, componentController.clone);

router.patch("/:id/publish", adminAuth, componentController.publishComponent);
router.patch("/:id/draft", adminAuth, componentController.draft);
router.patch("/:id/archive", adminAuth, componentController.archiveComponent);

router.get("/:id/versions", adminAuth, componentController.getVersions);
router.get("/:id/health", adminAuth, componentController.getHealth);
router.get("/:id/manifest", adminAuth, componentController.getManifest);

router.post("/:id/lock", adminAuth, lockComponent);
router.post("/:id/unlock", adminAuth, unlockComponent);

export default router;
