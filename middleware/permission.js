const { hasPermission } = require("../helpers/permissions");

/** requireAuth must run first — reads req.user.role. */
const requirePermission = (permission) => (req, res, next) => {
  if (!req.user || !hasPermission(req.user.role, permission)) {
    return res.status(403).json({ success: false, message: "You don't have access to this action" });
  }
  next();
};

module.exports = { requirePermission };
