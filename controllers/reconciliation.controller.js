const {
  ReconciliationItem,
  ReconciliationItemTicket,
  HaulTicket,
  HaulTicketLoadSection,
  HaulTicketMeasureSection,
  HaulTicketDisposalSection,
  User,
  Photo,
} = require("../models");
const { deriveStatus, computeQuantity, sequelize } = require("../helpers/haulTicketService");
const asyncHandler = require("../helpers/asyncHandler");

const serialize = (item) => ({
  id: item.id,
  haulTicketIds: (item.tickets || []).map((t) => t.id),
  reason: item.reason,
  suggestedMatch: item.suggestedMatch,
  status: item.status,
  resolvedBy: item.resolvedByUser
    ? item.resolvedByUser.name
    : item.status === "Resolved"
      ? "System — barcode matched automatically"
      : undefined,
  resolvedAt: item.resolvedAt ? item.resolvedAt.toISOString() : undefined,
});

const list = asyncHandler(async (req, res) => {
  const items = await ReconciliationItem.findAll({
    include: [
      { model: HaulTicket, as: "haulTickets", attributes: ["id"], through: { attributes: [] } },
      { model: User, as: "resolvedBy", attributes: ["id", "name"] },
    ],
    order: [["createdAt", "DESC"]],
  });
  res.json({
    success: true,
    reconciliationItems: items.map((item) =>
      serialize({ ...item.toJSON(), tickets: item.haulTickets, resolvedByUser: item.resolvedBy }),
    ),
  });
});

const addCandidate = asyncHandler(async (req, res) => {
  const item = await ReconciliationItem.findByPk(req.params.id);
  if (!item) return res.status(404).json({ success: false, message: "Reconciliation item not found" });
  const { ticketId } = req.body;
  if (!ticketId) return res.status(400).json({ success: false, message: "ticketId is required" });

  await ReconciliationItemTicket.findOrCreate({
    where: { reconciliationItemId: item.id, haulTicketId: ticketId },
  });

  const full = await ReconciliationItem.findByPk(item.id, {
    include: [
      { model: HaulTicket, as: "haulTickets", attributes: ["id"], through: { attributes: [] } },
      { model: User, as: "resolvedBy", attributes: ["id", "name"] },
    ],
  });
  res.status(201).json({
    success: true,
    reconciliationItem: serialize({ ...full.toJSON(), tickets: full.haulTickets, resolvedByUser: full.resolvedBy }),
  });
});

const join = asyncHandler(async (req, res) => {
  const item = await ReconciliationItem.findByPk(req.params.id, {
    include: [{ model: HaulTicket, as: "haulTickets", attributes: ["id"], through: { attributes: [] } }],
  });
  if (!item) return res.status(404).json({ success: false, message: "Reconciliation item not found" });
  if (item.haulTickets.length < 2) {
    return res.status(400).json({ success: false, message: "Add a second matching ticket before joining." });
  }

  const [primaryId, ...restIds] = item.haulTickets.map((t) => t.id);

  await sequelize.transaction(async (transaction) => {
    const primary = await HaulTicket.findByPk(primaryId, {
      include: [
        { model: HaulTicketLoadSection, as: "loadSection" },
        { model: HaulTicketMeasureSection, as: "measureSection" },
        { model: HaulTicketDisposalSection, as: "disposalSection" },
      ],
      transaction,
    });

    for (const otherId of restIds) {
      const other = await HaulTicket.findByPk(otherId, {
        include: [
          { model: HaulTicketLoadSection, as: "loadSection" },
          { model: HaulTicketMeasureSection, as: "measureSection" },
          { model: HaulTicketDisposalSection, as: "disposalSection" },
        ],
        transaction,
      });
      if (!other) continue;

      if (!primary.loadSection && other.loadSection) {
        await other.loadSection.update({ haulTicketId: primary.id }, { transaction });
        await Photo.update(
          { ownerId: primary.id },
          { where: { ownerType: "haul_load", ownerId: other.id }, transaction },
        );
      }
      if (!primary.measureSection && other.measureSection) {
        await other.measureSection.update({ haulTicketId: primary.id }, { transaction });
        await Photo.update(
          { ownerId: primary.id },
          { where: { ownerType: "haul_measure", ownerId: other.id }, transaction },
        );
      }
      if (!primary.disposalSection && other.disposalSection) {
        await other.disposalSection.update({ haulTicketId: primary.id }, { transaction });
        await Photo.update(
          { ownerId: primary.id },
          { where: { ownerType: "haul_disposal", ownerId: other.id }, transaction },
        );
      }
      await other.destroy({ transaction });
    }

    const reloaded = await HaulTicket.findByPk(primary.id, {
      include: [
        { model: HaulTicketLoadSection, as: "loadSection" },
        { model: HaulTicketMeasureSection, as: "measureSection" },
        { model: HaulTicketDisposalSection, as: "disposalSection" },
      ],
      transaction,
    });
    const quantity =
      reloaded.loadSection && reloaded.measureSection
        ? await computeQuantity(reloaded.loadSection.truckId, Number(reloaded.measureSection.fullPercent))
        : null;
    await reloaded.update(
      {
        computedQuantityCyd: quantity,
        status: deriveStatus({
          loadSection: reloaded.loadSection,
          measureSection: reloaded.measureSection,
          disposalSection: reloaded.disposalSection,
        }),
      },
      { transaction },
    );

    await ReconciliationItemTicket.destroy({ where: { reconciliationItemId: item.id }, transaction });
    await ReconciliationItemTicket.create(
      { reconciliationItemId: item.id, haulTicketId: primary.id },
      { transaction },
    );
    await item.update(
      { status: "Resolved", resolvedByUserId: req.user.id, resolvedAt: new Date() },
      { transaction },
    );
  });

  const full = await ReconciliationItem.findByPk(item.id, {
    include: [
      { model: HaulTicket, as: "haulTickets", attributes: ["id"], through: { attributes: [] } },
      { model: User, as: "resolvedBy", attributes: ["id", "name"] },
    ],
  });
  res.json({
    success: true,
    reconciliationItem: serialize({ ...full.toJSON(), tickets: full.haulTickets, resolvedByUser: full.resolvedBy }),
  });
});

module.exports = { list, addCandidate, join };
