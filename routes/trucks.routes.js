const express = require("express");
const { list, get, certify } = require("../controllers/trucks.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", requirePermission("trucks:view"), list);
router.get("/:id", requirePermission("trucks:view"), get);
router.post("/", requirePermission("trucks:certify"), certify);

module.exports = router;
