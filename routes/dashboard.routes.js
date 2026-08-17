const express = require("express");
const { getSummary } = require("../controllers/dashboard.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.get("/summary", requireAuth, requirePermission("dashboard:view"), getSummary);

module.exports = router;
