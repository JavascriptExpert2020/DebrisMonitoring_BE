const {
  HaulTicket,
  HaulTicketLoadSection,
  HaulTicketMeasureSection,
  HaulTicketDisposalSection,
  User,
} = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { savePhotos } = require("../helpers/photos");
const {
  deriveStatus,
  computeQuantity,
  serializeTicket,
  findFullTicket,
  findFullTicketById,
  snapshotSection,
  openReconciliationFor,
  autoResolveReconciliation,
  sequelize,
} = require("../helpers/haulTicketService");
const { requireFields } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const tickets = await HaulTicket.findAll({
    where: projectScopeWhere(req.user),
    order: [["createdAt", "DESC"]],
  });
  const full = await Promise.all(tickets.map((t) => findFullTicketById(t.id)));
  res.json({ success: true, haulTickets: await Promise.all(full.map(serializeTicket)) });
});

const get = asyncHandler(async (req, res) => {
  const ticket = await findFullTicket({ id: req.params.id, ...projectScopeWhere(req.user) });
  if (!ticket) return res.status(404).json({ success: false, message: "Haul ticket not found" });
  res.json({ success: true, haulTicket: await serializeTicket(ticket) });
});

const suggestedBarcode = asyncHandler(async (req, res) => {
  const [[row]] = await sequelize.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(paper_ticket_barcode FROM 4) AS INTEGER)), 450) + 1 AS next
     FROM haul_tickets WHERE paper_ticket_barcode ~ '^PT-[0-9]+$'`,
  );
  res.json({ success: true, paperTicketBarcode: `PT-${String(row.next).padStart(6, "0")}` });
});

const startLoad = asyncHandler(async (req, res) => {
  const { projectId, paperTicketBarcode, truckId, debrisTypeId, location, photos = [], signature } =
    req.body;
  if (!projectId || !paperTicketBarcode || !truckId || !debrisTypeId || !location || !signature) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  const ticket = await sequelize.transaction(async (transaction) => {
    const orphan = await HaulTicket.findOne({
      where: { paperTicketBarcode, projectId },
      include: [
        { model: HaulTicketLoadSection, as: "loadSection" },
        { model: HaulTicketMeasureSection, as: "measureSection" },
        { model: HaulTicketDisposalSection, as: "disposalSection" },
      ],
      transaction,
    });

    if (orphan && !orphan.loadSection) {
      await HaulTicketLoadSection.create(
        {
          haulTicketId: orphan.id,
          truckId,
          debrisTypeId,
          lat: location.lat,
          lng: location.lng,
          address: location.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
      await savePhotos("haul_load", orphan.id, photos, transaction);
      const quantity = orphan.measureSection
        ? await computeQuantity(truckId, Number(orphan.measureSection.fullPercent))
        : null;
      await orphan.update(
        { computedQuantityCyd: quantity, status: deriveStatus({ loadSection: true, measureSection: orphan.measureSection, disposalSection: orphan.disposalSection }) },
        { transaction },
      );
      await autoResolveReconciliation(orphan.id, transaction);
      return orphan.id;
    }

    const created = await HaulTicket.create(
      { projectId, paperTicketBarcode, status: "TowerPending", reviewStatus: "Pending" },
      { transaction },
    );
    await HaulTicketLoadSection.create(
      {
        haulTicketId: created.id,
        truckId,
        debrisTypeId,
        lat: location.lat,
        lng: location.lng,
        address: location.address || null,
        monitorUserId: req.user.id,
        signature,
        timestamp: new Date(),
      },
      { transaction },
    );
    await savePhotos("haul_load", created.id, photos, transaction);
    return created.id;
  });

  const full = await findFullTicketById(ticket);
  res.status(201).json({ success: true, haulTicket: await serializeTicket(full) });
});

const findAwaitingMeasure = asyncHandler(async (req, res) => {
  const ticket = await HaulTicket.findOne({
    where: { paperTicketBarcode: req.query.paperTicketBarcode, ...projectScopeWhere(req.user) },
    include: [
      { model: HaulTicketLoadSection, as: "loadSection" },
      { model: HaulTicketMeasureSection, as: "measureSection" },
    ],
  });
  if (!ticket || !ticket.loadSection || ticket.measureSection) {
    return res.json({ success: true, haulTicket: null });
  }
  const full = await findFullTicketById(ticket.id);
  res.json({ success: true, haulTicket: await serializeTicket(full) });
});

const findAwaitingDisposal = asyncHandler(async (req, res) => {
  const ticket = await HaulTicket.findOne({
    where: { paperTicketBarcode: req.query.paperTicketBarcode, ...projectScopeWhere(req.user) },
    include: [
      { model: HaulTicketLoadSection, as: "loadSection" },
      { model: HaulTicketMeasureSection, as: "measureSection" },
      { model: HaulTicketDisposalSection, as: "disposalSection" },
    ],
  });
  if (!ticket || !ticket.loadSection || !ticket.measureSection || ticket.disposalSection) {
    return res.json({ success: true, haulTicket: null });
  }
  const full = await findFullTicketById(ticket.id);
  res.json({ success: true, haulTicket: await serializeTicket(full) });
});

const submitMeasure = asyncHandler(async (req, res) => {
  const { paperTicketBarcode } = req.params;
  const { projectId, fullPercent, location, dumpSiteId, photos = [], signature } = req.body;
  if (!projectId || fullPercent == null || !signature) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  const result = await sequelize.transaction(async (transaction) => {
    const existing = await HaulTicket.findOne({
      where: { paperTicketBarcode, projectId },
      include: [
        { model: HaulTicketLoadSection, as: "loadSection" },
        { model: HaulTicketMeasureSection, as: "measureSection" },
        { model: HaulTicketDisposalSection, as: "disposalSection" },
      ],
      transaction,
    });

    if (existing && existing.loadSection && !existing.measureSection) {
      await HaulTicketMeasureSection.create(
        {
          haulTicketId: existing.id,
          fullPercent,
          dumpSiteId: dumpSiteId || null,
          lat: location?.lat ?? null,
          lng: location?.lng ?? null,
          address: location?.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
      await savePhotos("haul_measure", existing.id, photos, transaction);
      const quantity = await computeQuantity(existing.loadSection.truckId, fullPercent);
      await existing.update(
        {
          computedQuantityCyd: quantity,
          status: deriveStatus({
            loadSection: true,
            measureSection: true,
            disposalSection: existing.disposalSection,
          }),
        },
        { transaction },
      );
      return { matched: true, ticketId: existing.id };
    }

    const orphan = await HaulTicket.create(
      { projectId, paperTicketBarcode, status: "ReconciliationRequired", reviewStatus: "Pending" },
      { transaction },
    );
    await HaulTicketMeasureSection.create(
      {
        haulTicketId: orphan.id,
        fullPercent,
        dumpSiteId: dumpSiteId || null,
        lat: location?.lat ?? null,
        lng: location?.lng ?? null,
        address: location?.address || null,
        monitorUserId: req.user.id,
        signature,
        timestamp: new Date(),
      },
      { transaction },
    );
    await savePhotos("haul_measure", orphan.id, photos, transaction);
    await openReconciliationFor(
      orphan.id,
      `Paper ticket ${paperTicketBarcode} has a Measure record but no matching Load record — likely a mistyped barcode.`,
      transaction,
    );
    return { matched: false, ticketId: orphan.id };
  });

  const full = await findFullTicketById(result.ticketId);
  res.status(201).json({ success: true, matched: result.matched, ticket: await serializeTicket(full) });
});

const submitDisposal = asyncHandler(async (req, res) => {
  const { paperTicketBarcode } = req.params;
  const { projectId, photos = [], signature } = req.body;
  if (!projectId || !signature) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  const result = await sequelize.transaction(async (transaction) => {
    const existing = await HaulTicket.findOne({
      where: { paperTicketBarcode, projectId },
      include: [
        { model: HaulTicketLoadSection, as: "loadSection" },
        { model: HaulTicketMeasureSection, as: "measureSection" },
        { model: HaulTicketDisposalSection, as: "disposalSection" },
      ],
      transaction,
    });

    if (existing && existing.loadSection && existing.measureSection && !existing.disposalSection) {
      await HaulTicketDisposalSection.create(
        { haulTicketId: existing.id, monitorUserId: req.user.id, signature, timestamp: new Date() },
        { transaction },
      );
      await savePhotos("haul_disposal", existing.id, photos, transaction);
      await existing.update({ status: "Complete" }, { transaction });
      return { matched: true, ticketId: existing.id };
    }

    const orphan = await HaulTicket.create(
      { projectId, paperTicketBarcode, status: "ReconciliationRequired", reviewStatus: "Pending" },
      { transaction },
    );
    await HaulTicketDisposalSection.create(
      { haulTicketId: orphan.id, monitorUserId: req.user.id, signature, timestamp: new Date() },
      { transaction },
    );
    await savePhotos("haul_disposal", orphan.id, photos, transaction);
    await openReconciliationFor(
      orphan.id,
      `Paper ticket ${paperTicketBarcode} has a Disposal record but no matching Load/Measure record — likely a mistyped barcode.`,
      transaction,
    );
    return { matched: false, ticketId: orphan.id };
  });

  const full = await findFullTicketById(result.ticketId);
  res.status(201).json({ success: true, matched: result.matched, ticket: await serializeTicket(full) });
});

const amendLoad = asyncHandler(async (req, res) => {
  const { truckId, debrisTypeId, location, photos = [], signature } = req.body;
  requireFields(req.body, ["truckId", "debrisTypeId", "location", "signature"]);
  await sequelize.transaction(async (transaction) => {
    const ticket = await HaulTicket.findByPk(req.params.id, {
      include: [{ model: HaulTicketLoadSection, as: "loadSection", include: [{ model: User, as: "monitor" }] }],
      transaction,
    });
    if (!ticket) throw Object.assign(new Error("Haul ticket not found"), { status: 404 });

    if (ticket.loadSection) {
      await snapshotSection(ticket, "load", ticket.loadSection, "haul_load", transaction);
      await ticket.loadSection.update(
        {
          truckId,
          debrisTypeId,
          lat: location.lat,
          lng: location.lng,
          address: location.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
    } else {
      await HaulTicketLoadSection.create(
        {
          haulTicketId: ticket.id,
          truckId,
          debrisTypeId,
          lat: location.lat,
          lng: location.lng,
          address: location.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
    }
    await savePhotos("haul_load", ticket.id, photos, transaction);

    const measureSection = await ticket.getMeasureSection({ transaction });
    const quantity = measureSection ? await computeQuantity(truckId, Number(measureSection.fullPercent)) : null;
    const disposalSection = await ticket.getDisposalSection({ transaction });
    await ticket.update(
      {
        computedQuantityCyd: quantity,
        status: deriveStatus({ loadSection: true, measureSection, disposalSection }),
        reviewStatus: "Pending",
      },
      { transaction },
    );
  });

  const full = await findFullTicketById(req.params.id);
  res.json({ success: true, haulTicket: await serializeTicket(full) });
});

const amendMeasure = asyncHandler(async (req, res) => {
  const { fullPercent, location, dumpSiteId, photos = [], signature } = req.body;
  requireFields(req.body, ["fullPercent", "signature"]);
  await sequelize.transaction(async (transaction) => {
    const ticket = await HaulTicket.findByPk(req.params.id, {
      include: [
        { model: HaulTicketMeasureSection, as: "measureSection", include: [{ model: User, as: "monitor" }] },
        { model: HaulTicketLoadSection, as: "loadSection" },
      ],
      transaction,
    });
    if (!ticket) throw Object.assign(new Error("Haul ticket not found"), { status: 404 });

    if (ticket.measureSection) {
      await snapshotSection(ticket, "measure", ticket.measureSection, "haul_measure", transaction);
      await ticket.measureSection.update(
        {
          fullPercent,
          dumpSiteId: dumpSiteId || null,
          lat: location?.lat ?? null,
          lng: location?.lng ?? null,
          address: location?.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
    } else {
      await HaulTicketMeasureSection.create(
        {
          haulTicketId: ticket.id,
          fullPercent,
          dumpSiteId: dumpSiteId || null,
          lat: location?.lat ?? null,
          lng: location?.lng ?? null,
          address: location?.address || null,
          monitorUserId: req.user.id,
          signature,
          timestamp: new Date(),
        },
        { transaction },
      );
    }
    await savePhotos("haul_measure", ticket.id, photos, transaction);

    const quantity = ticket.loadSection ? await computeQuantity(ticket.loadSection.truckId, fullPercent) : null;
    const disposalSection = await ticket.getDisposalSection({ transaction });
    await ticket.update(
      {
        computedQuantityCyd: quantity,
        status: deriveStatus({ loadSection: ticket.loadSection, measureSection: true, disposalSection }),
        reviewStatus: "Pending",
      },
      { transaction },
    );
  });

  const full = await findFullTicketById(req.params.id);
  res.json({ success: true, haulTicket: await serializeTicket(full) });
});

const amendDisposal = asyncHandler(async (req, res) => {
  const { photos = [], signature } = req.body;
  requireFields(req.body, ["signature"]);
  await sequelize.transaction(async (transaction) => {
    const ticket = await HaulTicket.findByPk(req.params.id, {
      include: [{ model: HaulTicketDisposalSection, as: "disposalSection", include: [{ model: User, as: "monitor" }] }],
      transaction,
    });
    if (!ticket) throw Object.assign(new Error("Haul ticket not found"), { status: 404 });

    if (ticket.disposalSection) {
      await snapshotSection(ticket, "disposal", ticket.disposalSection, "haul_disposal", transaction);
      await ticket.disposalSection.update(
        { monitorUserId: req.user.id, signature, timestamp: new Date() },
        { transaction },
      );
    } else {
      await HaulTicketDisposalSection.create(
        { haulTicketId: ticket.id, monitorUserId: req.user.id, signature, timestamp: new Date() },
        { transaction },
      );
    }
    await savePhotos("haul_disposal", ticket.id, photos, transaction);
    await ticket.update({ reviewStatus: "Pending" }, { transaction });
  });

  const full = await findFullTicketById(req.params.id);
  res.json({ success: true, haulTicket: await serializeTicket(full) });
});

module.exports = {
  list,
  get,
  suggestedBarcode,
  startLoad,
  findAwaitingMeasure,
  findAwaitingDisposal,
  submitMeasure,
  submitDisposal,
  amendLoad,
  amendMeasure,
  amendDisposal,
};
