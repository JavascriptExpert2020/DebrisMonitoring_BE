const express = require("express");
const healthRoutes = require("./health.routes");
const authRoutes = require("./auth.routes");
const projectsRoutes = require("./projects.routes");
const debrisTypesRoutes = require("./debrisTypes.routes");
const sitesRoutes = require("./sites.routes");
const usersRoutes = require("./users.routes");
const trucksRoutes = require("./trucks.routes");
const haulTicketsRoutes = require("./haulTickets.routes");
const reconciliationRoutes = require("./reconciliation.routes");
const htsTicketsRoutes = require("./htsTickets.routes");
const reviewRoutes = require("./review.routes");
const reportsRoutes = require("./reports.routes");
const dashboardRoutes = require("./dashboard.routes");
const uploadsRoutes = require("./uploads.routes");

const router = express.Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/projects", projectsRoutes);
router.use("/debris-types", debrisTypesRoutes);
router.use("/sites", sitesRoutes);
router.use("/users", usersRoutes);
router.use("/trucks", trucksRoutes);
router.use("/haul-tickets", haulTicketsRoutes);
router.use("/reconciliation", reconciliationRoutes);
router.use("/hts-tickets", htsTicketsRoutes);
router.use("/review", reviewRoutes);
router.use("/reports", reportsRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/uploads", uploadsRoutes);

module.exports = router;
