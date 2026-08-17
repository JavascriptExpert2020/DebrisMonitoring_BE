const express = require("express");
const controller = require("../controllers/reports.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth, requirePermission("reports:view"));
router.get("/production", controller.getProductionReport);
router.get("/invoice", controller.getInvoiceReport);
router.get("/reimbursement/:projectId", requirePermission("reports:export"), controller.getReimbursementExport);

module.exports = router;
