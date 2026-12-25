import searchComponents from "../services/searchService.js";

export async function search(req, res, next) {
  const { type, category, q } = req.query;
  const query = req.params.query ?? q;

  if (typeof query !== "string" || !query.trim()) {
    return res.status(400).json({
      success: false,
      message: "q query parameter is required",
    });
  }

  try {
    const results = await searchComponents(query, { type, category });
    res.json({ success: true, count: results.length, results });
  } catch (error) {
    next(error);
  }
}
