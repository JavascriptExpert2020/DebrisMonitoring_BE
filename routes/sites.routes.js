const express = require("express");
const { list, create } = require("../controllers/sites.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", list);
router.post("/", requirePermission("setup:edit"), create);

module.exports = router;
