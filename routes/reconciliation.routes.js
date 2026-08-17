const express = require("express");
const { list, addCandidate, join } = require("../controllers/reconciliation.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth, requirePermission("reconciliation:act"));
router.get("/", list);
router.post("/:id/candidates", addCandidate);
router.post("/:id/join", join);

module.exports = router;
