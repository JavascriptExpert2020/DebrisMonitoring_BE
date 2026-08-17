const { verifyToken } = require("../helpers/jwt");
const { User, Project } = require("../models");

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: "Missing token" });
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const user = await User.findByPk(payload.sub, {
      include: [{ model: Project, as: "projects", attributes: ["id"] }],
    });
    if (!user || !user.active) {
      return res.status(401).json({ success: false, message: "Invalid session" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Auth middleware error", err);
    res.status(500).json({ success: false, message: "Unable to authenticate request" });
  }
};

module.exports = { requireAuth };
