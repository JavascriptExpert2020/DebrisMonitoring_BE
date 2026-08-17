const { DebrisType } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { validateEnum } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const serialize = (d) => ({
  id: d.id,
  name: d.name,
  category: d.category,
  unit: d.unit,
  unitRate: Number(d.unitRate),
  projectId: d.projectId,
});

const list = asyncHandler(async (req, res) => {
  const debrisTypes = await DebrisType.findAll({
    where: projectScopeWhere(req.user),
    order: [["createdAt", "ASC"]],
  });
  res.json({ success: true, debrisTypes: debrisTypes.map(serialize) });
});

const create = asyncHandler(async (req, res) => {
  const { name, category, unit, unitRate, projectId } = req.body;
  if (!name || !category || !unit || unitRate == null || !projectId) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }
  validateEnum(category, DebrisType.CATEGORIES, "category");
  validateEnum(unit, DebrisType.UNITS, "unit");
  const debrisType = await DebrisType.create({ name, category, unit, unitRate, projectId });
  res.status(201).json({ success: true, debrisType: serialize(debrisType) });
});

const update = asyncHandler(async (req, res) => {
  const debrisType = await DebrisType.findByPk(req.params.id);
  if (!debrisType) {
    return res.status(404).json({ success: false, message: "Debris type not found" });
  }
  const { name, category, unit, unitRate } = req.body;
  validateEnum(category, DebrisType.CATEGORIES, "category");
  validateEnum(unit, DebrisType.UNITS, "unit");
  await debrisType.update({
    ...(name !== undefined && { name }),
    ...(category !== undefined && { category }),
    ...(unit !== undefined && { unit }),
    ...(unitRate !== undefined && { unitRate }),
  });
  res.json({ success: true, debrisType: serialize(debrisType) });
});

module.exports = { list, create, update };
