import Component from "../models/Component.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

export const dashboard = async (req, res) => {
  try {
    const [users, projects, components, recentComponents, downloadsAgg] =
      await Promise.all([
        User.countDocuments(),
        Project.countDocuments(),
        Component.countDocuments(),
        Component.find()
          .sort({ updatedAt: -1 })
          .limit(5)
          .select("name slug status thumbnail updatedAt version"),
        Component.aggregate([
          { $group: { _id: null, total: { $sum: "$downloads" } } },
        ]),
      ]);

    const downloads = downloadsAgg[0]?.total || 0;

    res.json({
      success: true,
      stats: {
        users,
        projects,
        components,
        downloads,
      },
      recentComponents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
