const { Site } = require("../models");
const { projectScopeWhere } = require("../helpers/projectScope");
const { validateEnum } = require("../helpers/errors");
const asyncHandler = require("../helpers/asyncHandler");

const serialize = (s) => ({
  id: s.id,
  name: s.name,
  type: s.type,
  projectId: s.projectId,
  location: {
    lat: Number(s.lat),
    lng: Number(s.lng),
    address: s.address || undefined,
  },
});

const list = asyncHandler(async (req, res) => {
  const sites = await Site.findAll({
    where: projectScopeWhere(req.user),
    order: [["createdAt", "ASC"]],
  });
  res.json({ success: true, sites: sites.map(serialize) });
});

const create = asyncHandler(async (req, res) => {
  const { name, type, projectId, location } = req.body;
  if (!name || !type || !projectId || !location) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }
  validateEnum(type, Site.TYPES, "type");
  const site = await Site.create({
    name,
    type,
    projectId,
    lat: location.lat,
    lng: location.lng,
    address: location.address || null,
  });
  res.status(201).json({ success: true, site: serialize(site) });
});

module.exports = { list, create };
