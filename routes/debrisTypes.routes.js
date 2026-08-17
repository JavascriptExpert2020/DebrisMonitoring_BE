const express = require("express");
const { list, create, update } = require("../controllers/debrisTypes.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", list);
router.post("/", requirePermission("setup:edit"), create);
router.patch("/:id", requirePermission("setup:edit"), update);

module.exports = router;
