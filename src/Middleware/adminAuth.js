const requireAuth = require("./authMiddleware");

const adminAuth = async (req, res, next) => {
  await requireAuth(req, res, () => {
    if (req.payload.role !== "admin") {
      return res.status(403).json({
        error: true,
        message: "Admin access required",
      });
    }

    next();
  });
};

module.exports = adminAuth;