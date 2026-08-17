const { HtsTicket, ReconciliationItem, HaulTicket } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { listScopedHaulTickets, listScopedTrucks } = require("./reports.controller");
const asyncHandler = require("../helpers/asyncHandler");

const getSummary = asyncHandler(async (req, res) => {
  const scope = projectScopeWhere(req.user);

  const [trucks, haulTickets, htsTicketCount, pendingHaulCount, pendingHtsCount] = await Promise.all([
    listScopedTrucks(req.user),
    listScopedHaulTickets(req.user),
    HtsTicket.count({ where: scope }),
    HaulTicket.count({ where: { ...scope, reviewStatus: "Pending" } }),
    HtsTicket.count({ where: { ...scope, reviewStatus: "Pending" } }),
  ]);

  const haulTicketIds = new Set(haulTickets.map((t) => t.id));
  const allOpenItems = await ReconciliationItem.findAll({
    where: { status: "Open" },
    include: [{ model: HaulTicket, as: "haulTickets", attributes: ["id"], through: { attributes: [] } }],
  });
  const openReconciliation = allOpenItems.filter((item) =>
    item.haulTickets.some((t) => haulTicketIds.has(t.id)),
  ).length;

  res.json({
    success: true,
    dashboardSummary: {
      certifiedTrucks: trucks.length,
      haulTicketsInProgress: haulTickets.filter((t) => t.status !== "Complete").length,
      htsTicketsLogged: htsTicketCount,
      pendingReview: pendingHaulCount + pendingHtsCount,
      openReconciliation,
    },
  });
});

module.exports = { getSummary };
