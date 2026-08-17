const express = require("express");
const controller = require("../controllers/review.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/queue", requirePermission("review:act"), controller.getQueue);
router.get("/history", requirePermission("review:act"), controller.getHistoryForRecords);
// Single-record history is also read by the monitor who created that record — a
// Correction action needs to be visible to whoever has to act on it, not just
// managers. Anyone who can view tickets at all can read one record's history.
router.get("/history/:recordId", requirePermission("tickets:view"), controller.getHistory);
router.post("/actions", requirePermission("review:act"), controller.submitAction);

module.exports = router;
