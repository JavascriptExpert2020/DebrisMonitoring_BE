const { Truck, TruckReduction, User, sequelize } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { savePhotos, getPhotosByOwners, getPhotos } = require("../helpers/photos");
const { validateEnum } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const nextBarcode = async (transaction) => {
  const [[row]] = await sequelize.query(
    `SELECT COALESCE(MAX(CAST(SUBSTRING(barcode FROM 5) AS INTEGER)), 90000) + 1 AS next
     FROM trucks WHERE barcode ~ '^TRK-[0-9]+$'`,
    { transaction },
  );
  return `TRK-${row.next}`;
};

const serialize = (t, photos) => ({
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
  photos: photos || [],
  location:
    t.lat != null
      ? { lat: Number(t.lat), lng: Number(t.lng), address: t.address || undefined }
      : undefined,
  signature: t.signature,
  certifiedAt: t.certifiedAt.toISOString(),
  certifiedBy: t.certifiedBy ? t.certifiedBy.name : undefined,
  projectId: t.projectId,
});

const list = asyncHandler(async (req, res) => {
  const trucks = await Truck.findAll({
    where: projectScopeWhere(req.user),
    include: [
      { model: TruckReduction, as: "reductions" },
      { model: User, as: "certifiedBy", attributes: ["id", "name"] },
    ],
    order: [["certifiedAt", "DESC"]],
  });
  const photosMap = await getPhotosByOwners(
    "truck",
    trucks.map((t) => t.id),
  );
  res.json({ success: true, trucks: trucks.map((t) => serialize(t, photosMap[t.id])) });
});

const get = asyncHandler(async (req, res) => {
  const truck = await Truck.findOne({
    where: { id: req.params.id, ...projectScopeWhere(req.user) },
    include: [
      { model: TruckReduction, as: "reductions" },
      { model: User, as: "certifiedBy", attributes: ["id", "name"] },
    ],
  });
  if (!truck) {
    return res.status(404).json({ success: false, message: "Truck not found" });
  }
  const photos = await getPhotos("truck", truck.id);
  res.json({ success: true, truck: serialize(truck, photos) });
});

const certify = asyncHandler(async (req, res) => {
  const {
    contractor,
    truckType,
    bedLengthFt,
    bedWidthFt,
    bedDepthFt,
    isIrregularBed,
    bedShapeNotes,
    certifiedCapacityCyd,
    reductions = [],
    photos = [],
    location,
    signature,
    projectId,
  } = req.body;

  if (!contractor || !truckType || !certifiedCapacityCyd || !signature || !projectId) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }
  validateEnum(truckType, Truck.TRUCK_TYPES, "truckType");

  const truck = await sequelize.transaction(async (transaction) => {
    const barcode = await nextBarcode(transaction);
    const created = await Truck.create(
      {
        projectId,
        barcode,
        contractor,
        truckType,
        bedLengthFt,
        bedWidthFt,
        bedDepthFt,
        isIrregularBed: !!isIrregularBed,
        bedShapeNotes: bedShapeNotes || null,
        certifiedCapacityCyd,
        lat: location?.lat ?? null,
        lng: location?.lng ?? null,
        address: location?.address || null,
        signature,
        certifiedByUserId: req.user.id,
        certifiedAt: new Date(),
      },
      { transaction },
    );

    if (reductions.length) {
      await TruckReduction.bulkCreate(
        reductions.map((r) => ({ truckId: created.id, reason: r.reason, percent: r.percent })),
        { transaction },
      );
    }
    await savePhotos("truck", created.id, photos, transaction);
    return created;
  });

  const full = await Truck.findByPk(truck.id, {
    include: [
      { model: TruckReduction, as: "reductions" },
      { model: User, as: "certifiedBy", attributes: ["id", "name"] },
    ],
  });
  const savedPhotos = await getPhotos("truck", truck.id);
  res.status(201).json({ success: true, truck: serialize(full, savedPhotos) });
});

module.exports = { list, get, certify };
