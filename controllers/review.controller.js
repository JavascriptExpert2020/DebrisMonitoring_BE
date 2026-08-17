const {
  HaulTicket,
  HaulTicketLoadSection,
  HaulTicketMeasureSection,
  HaulTicketDisposalSection,
  HtsTicket,
  DebrisType,
  ReviewHistoryEntry,
  User,
  sequelize,
} = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const asyncHandler = require("../helpers/asyncHandler");
const { Op } = require("sequelize");

const ACTION_TO_REVIEW_STATUS = {
  Approve: "Approved",
  Reject: "Rejected",
  Correction: "Pending",
  Flag: "Flagged",
  Close: "Closed",
};

const serializeHistoryEntry = (h) => ({
  id: h.id,
  recordId: h.recordType === "HaulTicket" ? h.haulTicketId : h.htsTicketId,
  recordType: h.recordType,
  action: h.action,
  actor: h.actor.name,
  timestamp: h.timestamp.toISOString(),
  note: h.note || undefined,
});

const getQueue = asyncHandler(async (req, res) => {
  const scope = projectScopeWhere(req.user);

  const haulTickets = await HaulTicket.findAll({
    where: { ...scope, reviewStatus: "Pending" },
    include: [
      { model: HaulTicketLoadSection, as: "loadSection", include: [{ model: DebrisType, as: "debrisType" }] },
      { model: HaulTicketMeasureSection, as: "measureSection" },
      { model: HaulTicketDisposalSection, as: "disposalSection" },
    ],
  });
  const htsTickets = await HtsTicket.findAll({
    where: { ...scope, reviewStatus: "Pending" },
  });

  const haulItems = haulTickets.map((t) => ({
    recordId: t.id,
    recordType: "HaulTicket",
    paperTicketBarcode: t.paperTicketBarcode,
    projectId: t.projectId,
    submittedAt: (
      t.disposalSection?.timestamp ||
      t.measureSection?.timestamp ||
      t.loadSection?.timestamp ||
      t.createdAt
    ).toISOString(),
    summary: t.loadSection ? `${t.loadSection.debrisType.name} — ${t.status}` : t.status,
  }));

  const htsItems = htsTickets.map((t) => ({
    recordId: t.id,
    recordType: "HtsTicket",
    paperTicketBarcode: t.paperTicketBarcode,
    projectId: t.projectId,
    submittedAt: t.timestamp.toISOString(),
    summary: `${t.type} — ${t.sizeBracket}`,
  }));

  const queue = [...haulItems, ...htsItems].sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));
  res.json({ success: true, reviewQueue: queue });
});

const getHistory = asyncHandler(async (req, res) => {
  const entries = await ReviewHistoryEntry.findAll({
    where: { [Op.or]: [{ haulTicketId: req.params.recordId }, { htsTicketId: req.params.recordId }] },
    include: [{ model: User, as: "actor", attributes: ["id", "name"] }],
    order: [["timestamp", "ASC"]],
  });
  res.json({ success: true, reviewHistory: entries.map(serializeHistoryEntry) });
});

const getHistoryForRecords = asyncHandler(async (req, res) => {
  const recordIds = (req.query.recordIds || "").split(",").filter(Boolean);
  const entries = await ReviewHistoryEntry.findAll({
    where: { [Op.or]: [{ haulTicketId: recordIds }, { htsTicketId: recordIds }] },
    include: [{ model: User, as: "actor", attributes: ["id", "name"] }],
    order: [["timestamp", "ASC"]],
  });
  res.json({ success: true, reviewHistory: entries.map(serializeHistoryEntry) });
});

const submitAction = asyncHandler(async (req, res) => {
  const { recordId, recordType, action, note } = req.body;
  if (!recordId || !recordType || !action || !ACTION_TO_REVIEW_STATUS[action]) {
    return res.status(400).json({ success: false, message: "Missing or invalid fields" });
  }

  const nextStatus = ACTION_TO_REVIEW_STATUS[action];

  const entry = await sequelize.transaction(async (transaction) => {
    const Model = recordType === "HaulTicket" ? HaulTicket : HtsTicket;
    const record = await Model.findOne({
      where: { id: recordId, ...projectScopeWhere(req.user) },
      transaction,
    });
    if (!record) throw Object.assign(new Error("Record not found"), { status: 404 });

    await record.update({ reviewStatus: nextStatus }, { transaction });
    const created = await ReviewHistoryEntry.create(
      {
        recordType,
        haulTicketId: recordType === "HaulTicket" ? recordId : null,
        htsTicketId: recordType === "HtsTicket" ? recordId : null,
        action,
        actorUserId: req.user.id,
        timestamp: new Date(),
        note: note || null,
      },
      { transaction },
    );
    return created;
  });

  const full = await ReviewHistoryEntry.findByPk(entry.id, {
    include: [{ model: User, as: "actor", attributes: ["id", "name"] }],
  });
  res.status(201).json({ success: true, reviewHistoryEntry: serializeHistoryEntry(full) });
});

module.exports = { getQueue, getHistory, getHistoryForRecords, submitAction };
