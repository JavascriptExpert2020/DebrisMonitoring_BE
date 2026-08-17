const { HtsTicket, HtsTicketVersion, User, Photo, sequelize } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { getSinglePhoto, savePhotos } = require("../helpers/photos");
const { getSizeBracketLabel } = require("../helpers/sizeBracket");
const { validateEnum, requireFields } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const serializeTicket = async (t) => {
  const [hazardPhoto, threatPhoto, sizePhoto, stumpFillPhoto] = await Promise.all([
    getSinglePhoto("hts_hazard", t.id),
    getSinglePhoto("hts_threat", t.id),
    getSinglePhoto("hts_size", t.id),
    t.stumpFillDirtVolumeCyd != null ? getSinglePhoto("hts_stump_fill", t.id) : null,
  ]);

  return {
    id: t.id,
    paperTicketBarcode: t.paperTicketBarcode,
    projectId: t.projectId,
    type: t.type,
    hazardPhoto,
    threatPhoto,
    sizePhoto,
    diameterInches: Number(t.diameterInches),
    sizeBracket: t.sizeBracket,
    location: { lat: Number(t.lat), lng: Number(t.lng), address: t.address || undefined },
    debrisTypeId: t.debrisTypeId,
    monitor: t.monitor.name,
    timestamp: t.timestamp.toISOString(),
    signature: t.signature,
    stumpFill:
      t.stumpFillDirtVolumeCyd != null
        ? { photo: stumpFillPhoto, dirtVolumeCyd: Number(t.stumpFillDirtVolumeCyd) }
        : undefined,
    reviewStatus: t.reviewStatus,
    previousVersions: (t.previousVersions || []).map((v) => ({
      data: v.data,
      supersededAt: v.supersededAt.toISOString(),
      supersededBy: v.supersededBy ? v.supersededBy.name : v.supersededByUserId,
    })),
  };
};

const INCLUDES = [
  { model: User, as: "monitor", attributes: ["id", "name"] },
  {
    model: HtsTicketVersion,
    as: "previousVersions",
    include: [{ model: User, as: "supersededBy", attributes: ["id", "name"] }],
  },
];

const list = asyncHandler(async (req, res) => {
  const tickets = await HtsTicket.findAll({
    where: projectScopeWhere(req.user),
    include: INCLUDES,
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, htsTickets: await Promise.all(tickets.map(serializeTicket)) });
});

const get = asyncHandler(async (req, res) => {
  const ticket = await HtsTicket.findOne({
    where: { id: req.params.id, ...projectScopeWhere(req.user) },
    include: INCLUDES,
  });
  if (!ticket) return res.status(404).json({ success: false, message: "HTS ticket not found" });
  res.json({ success: true, htsTicket: await serializeTicket(ticket) });
});

const suggestedBarcode = asyncHandler(async (req, res) => {
  const [[row]] = await sequelize.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(paper_ticket_barcode FROM 9) AS INTEGER)), 8900) + 1 AS next
     FROM hts_tickets WHERE paper_ticket_barcode ~ '^PT-HTS-[0-9]+$'`,
  );
  res.json({ success: true, paperTicketBarcode: `PT-HTS-${row.next}` });
});

const create = asyncHandler(async (req, res) => {
  const {
    projectId,
    paperTicketBarcode,
    type,
    hazardPhoto,
    threatPhoto,
    sizePhoto,
    diameterInches,
    location,
    debrisTypeId,
    signature,
  } = req.body;

  if (
    !projectId ||
    !paperTicketBarcode ||
    !type ||
    !hazardPhoto ||
    !threatPhoto ||
    !sizePhoto ||
    diameterInches == null ||
    !location ||
    !debrisTypeId ||
    !signature
  ) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }
  validateEnum(type, HtsTicket.TYPES, "type");

  const ticket = await sequelize.transaction(async (transaction) => {
    const created = await HtsTicket.create(
      {
        projectId,
        paperTicketBarcode,
        type,
        diameterInches,
        sizeBracket: getSizeBracketLabel(diameterInches),
        lat: location.lat,
        lng: location.lng,
        address: location.address || null,
        debrisTypeId,
        monitorUserId: req.user.id,
        signature,
        timestamp: new Date(),
        reviewStatus: "Pending",
      },
      { transaction },
    );
    await savePhotos("hts_hazard", created.id, hazardPhoto, transaction);
    await savePhotos("hts_threat", created.id, threatPhoto, transaction);
    await savePhotos("hts_size", created.id, sizePhoto, transaction);
    return created;
  });

  const full = await HtsTicket.findByPk(ticket.id, { include: INCLUDES });
  res.status(201).json({ success: true, htsTicket: await serializeTicket(full) });
});

const addStumpFill = asyncHandler(async (req, res) => {
  const ticket = await HtsTicket.findByPk(req.params.id);
  if (!ticket) return res.status(404).json({ success: false, message: "HTS ticket not found" });
  const { photo, dirtVolumeCyd } = req.body;
  if (!photo || dirtVolumeCyd == null) {
    return res.status(400).json({ success: false, message: "photo and dirtVolumeCyd are required" });
  }
  await sequelize.transaction(async (transaction) => {
    await ticket.update({ stumpFillDirtVolumeCyd: dirtVolumeCyd }, { transaction });
    await savePhotos("hts_stump_fill", ticket.id, photo, transaction);
  });

  const full = await HtsTicket.findByPk(ticket.id, { include: INCLUDES });
  res.json({ success: true, htsTicket: await serializeTicket(full) });
});

const amend = asyncHandler(async (req, res) => {
  const ticket = await HtsTicket.findByPk(req.params.id, { include: INCLUDES });
  if (!ticket) return res.status(404).json({ success: false, message: "HTS ticket not found" });

  const { hazardPhoto, threatPhoto, sizePhoto, diameterInches, location, debrisTypeId } = req.body;
  requireFields(req.body, [
    "hazardPhoto",
    "threatPhoto",
    "sizePhoto",
    "diameterInches",
    "location",
    "debrisTypeId",
  ]);

  await sequelize.transaction(async (transaction) => {
    const [prevHazard, prevThreat, prevSize] = await Promise.all([
      getSinglePhoto("hts_hazard", ticket.id),
      getSinglePhoto("hts_threat", ticket.id),
      getSinglePhoto("hts_size", ticket.id),
    ]);
    await HtsTicketVersion.create(
      {
        htsTicketId: ticket.id,
        data: {
          hazardPhoto: prevHazard,
          threatPhoto: prevThreat,
          sizePhoto: prevSize,
          diameterInches: Number(ticket.diameterInches),
          sizeBracket: ticket.sizeBracket,
          location: { lat: Number(ticket.lat), lng: Number(ticket.lng), address: ticket.address || undefined },
          debrisTypeId: ticket.debrisTypeId,
        },
        supersededAt: new Date(),
        supersededByUserId: req.user.id,
      },
      { transaction },
    );

    await Photo.destroy({
      where: { ownerType: ["hts_hazard", "hts_threat", "hts_size"], ownerId: ticket.id },
      transaction,
    });
    await savePhotos("hts_hazard", ticket.id, hazardPhoto, transaction);
    await savePhotos("hts_threat", ticket.id, threatPhoto, transaction);
    await savePhotos("hts_size", ticket.id, sizePhoto, transaction);

    await ticket.update(
      {
        diameterInches,
        sizeBracket: getSizeBracketLabel(diameterInches),
        lat: location.lat,
        lng: location.lng,
        address: location.address || null,
        debrisTypeId,
        monitorUserId: req.user.id,
        reviewStatus: "Pending",
      },
      { transaction },
    );
  });

  const full = await HtsTicket.findByPk(ticket.id, { include: INCLUDES });
  res.json({ success: true, htsTicket: await serializeTicket(full) });
});

module.exports = { list, get, suggestedBarcode, create, addStumpFill, amend, serializeTicket, INCLUDES };
