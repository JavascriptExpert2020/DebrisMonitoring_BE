const express = require("express");
const controller = require("../controllers/htsTickets.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", requirePermission("tickets:view"), controller.list);
router.get("/suggested-barcode", controller.suggestedBarcode);
router.get("/:id", requirePermission("tickets:view"), controller.get);
router.post("/", requirePermission("hts:create"), controller.create);
router.post("/:id/stump-fill", requirePermission("hts:create"), controller.addStumpFill);
router.patch("/:id", requirePermission("review:act"), controller.amend);

module.exports = router;
