const { User, Project } = require("../models");
const { verifyPassword } = require("../helpers/password");
const { issueToken } = require("../helpers/jwt");
const serializeUser = require("../helpers/serializeUser");
const asyncHandler = require("../helpers/asyncHandler");

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ success: false, message: "Email and password are required" });
  }

  const user = await User.scope("withPassword").findOne({
    where: { email: email.toLowerCase().trim() },
    include: [{ model: Project, as: "projects", attributes: ["id"] }],
  });

  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  }

  const token = issueToken(user);
  res.status(200).json({ success: true, token, user: serializeUser(user) });
});

const me = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, user: serializeUser(req.user) });
});

module.exports = { login, me };
