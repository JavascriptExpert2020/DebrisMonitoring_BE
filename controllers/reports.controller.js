const { HaulTicket, HtsTicket, Truck, TruckReduction, DebrisType, User } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { serializeTicket: serializeHaulTicket, findFullTicketById } = require("../helpers/haulTicketService");
const { serializeTicket: serializeHtsTicket, INCLUDES: HTS_INCLUDES } = require("./htsTickets.controller");
const { getPhotosByOwners } = require("../helpers/photos");
const { Op } = require("sequelize");
const asyncHandler = require("../helpers/asyncHandler");

const listScopedHaulTickets = async (user) => {
  const ids = (await HaulTicket.findAll({ where: projectScopeWhere(user), attributes: ["id"] })).map(
    (t) => t.id,
  );
  const full = await Promise.all(ids.map(findFullTicketById));
  return Promise.all(full.map(serializeHaulTicket));
};

const listScopedTrucks = async (user) => {
  const trucks = await Truck.findAll({
    where: projectScopeWhere(user),
    include: [
      { model: TruckReduction, as: "reductions" },
      { model: User, as: "certifiedBy", attributes: ["id", "name"] },
    ],
  });
  const photosMap = await getPhotosByOwners("truck", trucks.map((t) => t.id));
  return trucks.map((t) => ({
    id: t.id,
    barcode: t.barcode,
    contractor: t.contractor,
    truckType: t.truckType,
    bedLengthFt: Number(t.bedLengthFt),
    bedWidthFt: Number(t.bedWidthFt),
    bedDepthFt: Number(t.bedDepthFt),
    isIrregularBed: t.isIrregularBed,
    bedShapeNotes: t.bedShapeNotes || undefined,
    certifiedCapacityCyd: Number(t.certifiedCapacityCyd),
    reductions: (t.reductions || []).map((r) => ({ reason: r.reason, percent: Number(r.percent) })),
    photos: photosMap[t.id] || [],
    location: t.lat != null ? { lat: Number(t.lat), lng: Number(t.lng), address: t.address || undefined } : undefined,
    signature: t.signature,
    certifiedAt: t.certifiedAt.toISOString(),
    certifiedBy: t.certifiedBy ? t.certifiedBy.name : undefined,
    projectId: t.projectId,
  }));
};

const debrisTypeNames = async () => {
  const rows = await DebrisType.findAll({ attributes: ["id", "name"] });
  const map = {};
  for (const r of rows) map[r.id] = r.name;
  return map;
};

const getProductionReport = asyncHandler(async (req, res) => {
  const [tickets, trucks, debrisNames] = await Promise.all([
    listScopedHaulTickets(req.user),
    listScopedTrucks(req.user),
    debrisTypeNames(),
  ]);

  const byDebrisType = new Map();
  const byDay = new Map();
  const activeTruckIds = new Set();
  const activeMonitors = new Set();

  for (const ticket of tickets) {
    if (ticket.loadSection) {
      activeTruckIds.add(ticket.loadSection.truckId);
      activeMonitors.add(ticket.loadSection.monitor);
    }
    if (ticket.measureSection) activeMonitors.add(ticket.measureSection.monitor);
    if (ticket.disposalSection) activeMonitors.add(ticket.disposalSection.monitor);

    if (!ticket.loadSection || ticket.computedQuantityCyd === undefined) continue;

    const debrisKey = ticket.loadSection.debrisTypeId;
    const debrisEntry = byDebrisType.get(debrisKey) || { loadCount: 0, totalQuantityCyd: 0 };
    debrisEntry.loadCount += 1;
    debrisEntry.totalQuantityCyd += ticket.computedQuantityCyd;
    byDebrisType.set(debrisKey, debrisEntry);

    const dayKey = ticket.loadSection.timestamp.slice(0, 10);
    const dayEntry = byDay.get(dayKey) || { loadCount: 0, totalQuantityCyd: 0 };
    dayEntry.loadCount += 1;
    dayEntry.totalQuantityCyd += ticket.computedQuantityCyd;
    byDay.set(dayKey, dayEntry);
  }

  const report = {
    byDebrisType: Array.from(byDebrisType.entries()).map(([id, entry]) => ({
      debrisTypeId: id,
      debrisTypeName: debrisNames[id] || id,
      ...entry,
    })),
    byDay: Array.from(byDay.entries())
      .map(([date, entry]) => ({ date, ...entry }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    activeTrucks: trucks.filter((t) => activeTruckIds.has(t.id)).map((t) => ({ id: t.id, barcode: t.barcode })),
    activeMonitors: Array.from(activeMonitors).sort(),
  };

  res.json({ success: true, productionReport: report });
});

const getInvoiceReport = asyncHandler(async (req, res) => {
  const [tickets, trucks, debrisTypes] = await Promise.all([
    listScopedHaulTickets(req.user),
    listScopedTrucks(req.user),
    DebrisType.findAll(),
  ]);
  const byKey = new Map();

  for (const ticket of tickets) {
    if (!ticket.loadSection || ticket.computedQuantityCyd === undefined) continue;
    const truck = trucks.find((t) => t.id === ticket.loadSection.truckId);
    const debrisType = debrisTypes.find((d) => d.id === ticket.loadSection.debrisTypeId);
    if (!truck || !debrisType) continue;

    const key = `${truck.contractor}::${debrisType.id}`;
    const existing = byKey.get(key);
    const unitRate = Number(debrisType.unitRate);
    if (existing) {
      existing.quantity += ticket.computedQuantityCyd;
      existing.total = existing.quantity * existing.unitRate;
    } else {
      byKey.set(key, {
        contractor: truck.contractor,
        debrisTypeName: debrisType.name,
        quantity: ticket.computedQuantityCyd,
        unitRate,
        total: ticket.computedQuantityCyd * unitRate,
      });
    }
  }

  res.json({ success: true, invoiceReport: Array.from(byKey.values()) });
});

const getReimbursementExport = asyncHandler(async (req, res) => {
  const { projectId } = req.params;
  const scope = projectScopeWhere(req.user, "id");
  if (scope.id && !scope.id.includes(projectId)) {
    return res.status(403).json({ success: false, message: "You don't have access to this project" });
  }

  const [haulTickets, htsTicketRows, trucks] = await Promise.all([
    listScopedHaulTickets(req.user),
    HtsTicket.findAll({ where: { projectId }, include: HTS_INCLUDES }),
    listScopedTrucks(req.user),
  ]);

  const projectHaulTickets = haulTickets.filter((t) => t.projectId === projectId);
  const projectTrucks = trucks.filter((t) => t.projectId === projectId);
  const htsTickets = await Promise.all(htsTicketRows.map(serializeHtsTicket));

  const { ReviewHistoryEntry } = require("../models");
  const recordIds = [...projectHaulTickets.map((t) => t.id), ...htsTickets.map((t) => t.id)];
  const historyEntries = await ReviewHistoryEntry.findAll({
    where: { [Op.or]: [{ haulTicketId: recordIds }, { htsTicketId: recordIds }] },
    include: [{ model: User, as: "actor", attributes: ["id", "name"] }],
    order: [["timestamp", "ASC"]],
  });

  res.json({
    success: true,
    reimbursementExport: {
      summary: {
        projectId,
        haulTicketCount: projectHaulTickets.length,
        htsTicketCount: htsTickets.length,
        truckCertificationCount: projectTrucks.length,
        generatedAt: new Date().toISOString(),
      },
      haulTickets: projectHaulTickets,
      htsTickets,
      truckCertifications: projectTrucks,
      reviewHistory: historyEntries.map((h) => ({
        id: h.id,
        recordId: h.recordType === "HaulTicket" ? h.haulTicketId : h.htsTicketId,
        recordType: h.recordType,
        action: h.action,
        actor: h.actor.name,
        timestamp: h.timestamp.toISOString(),
        note: h.note || undefined,
      })),
    },
  });
});

module.exports = { getProductionReport, getInvoiceReport, getReimbursementExport, listScopedHaulTickets, listScopedTrucks };
