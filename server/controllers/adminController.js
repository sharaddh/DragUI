import Component from "../models/Component.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

export const dashboard = async (req, res) => {
  try {
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) =>
      new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)));
    const [users, projects, components, recentComponents, downloadsAgg, registrations, statuses] =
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
        User.aggregate([
          { $match: { createdAt: { $gte: months[0] } } },
          { $group: { _id: { $dateToString: { date: "$createdAt", format: "%Y-%m" } }, count: { $sum: 1 } } },
        ]),
        Component.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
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
      signups: months.map(date => ({
        name: date.toLocaleString("en", { month: "short", timeZone: "UTC" }),
        value: registrations.find(row => row._id === date.toISOString().slice(0, 7))?.count ?? 0,
      })),
      statusCounts: Object.fromEntries(statuses.map(row => [row._id, row.count])),
      recentComponents,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
