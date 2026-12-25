import express from "express";

import {
  getRegistry,
  getRegistryComponent,
  getManifest,
  getVersion,
  searchRegistry,
} from "../controllers/registryController.js";

const router = express.Router();

router.get("/", getRegistry);
router.get("/search", searchRegistry);
router.get("/search/:query", searchRegistry);
router.get("/manifest/:name", getManifest);
router.get("/version/:component", getVersion);
router.get("/:slug", getRegistryComponent);

export default router;
