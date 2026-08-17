const express = require("express");
const controller = require("../controllers/haulTickets.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", requirePermission("tickets:view"), controller.list);
router.get("/suggested-barcode", controller.suggestedBarcode);
router.get("/awaiting-measure", requirePermission("tickets:createMeasure"), controller.findAwaitingMeasure);
router.get(
  "/awaiting-disposal",
  requirePermission("tickets:createDisposal"),
  controller.findAwaitingDisposal,
);
router.get("/:id", requirePermission("tickets:view"), controller.get);
router.post("/load", requirePermission("tickets:createLoad"), controller.startLoad);
router.post(
  "/:paperTicketBarcode/measure",
  requirePermission("tickets:createMeasure"),
  controller.submitMeasure,
);
router.post(
  "/:paperTicketBarcode/disposal",
  requirePermission("tickets:createDisposal"),
  controller.submitDisposal,
);
router.patch("/:id/load", requirePermission("review:act"), controller.amendLoad);
router.patch("/:id/measure", requirePermission("review:act"), controller.amendMeasure);
router.patch("/:id/disposal", requirePermission("review:act"), controller.amendDisposal);

module.exports = router;
