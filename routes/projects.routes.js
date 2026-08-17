const express = require("express");
const { list, get, create, addContract } = require("../controllers/projects.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", list);
router.get("/:id", get);
router.post("/", requirePermission("setup:edit"), create);
router.post("/:id/contracts", requirePermission("setup:edit"), addContract);

module.exports = router;
