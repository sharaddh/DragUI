import express from "express";
import * as searchController from "../controllers/searchController.js";

const router = express.Router();

router.get("/", searchController.search);
router.get("/search/:query", (req, res, next) => {
  req.query.q = req.params.query;
  return searchController.search(req, res, next);
});

export default router;
