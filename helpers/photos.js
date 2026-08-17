"use strict";

const { Photo } = require("../models");

const serializePhoto = (row) => ({
  id: row.id,
  url: row.url,
  caption: row.caption || undefined,
  takenAt: row.takenAt.toISOString(),
});

/** Persists a Photo[] (or a single Photo) under ownerType/ownerId. */
const savePhotos = async (ownerType, ownerId, photos, transaction) => {
  const list = Array.isArray(photos) ? photos : photos ? [photos] : [];
  if (!list.length) return;
  await Photo.bulkCreate(
    list.map((p) => ({
      ownerType,
      ownerId,
      url: p.url,
      caption: p.caption || null,
      takenAt: p.takenAt ? new Date(p.takenAt) : new Date(),
    })),
    { transaction },
  );
};

const getPhotos = async (ownerType, ownerId) => {
  const rows = await Photo.findAll({ where: { ownerType, ownerId }, order: [["takenAt", "ASC"]] });
  return rows.map(serializePhoto);
};

const getSinglePhoto = async (ownerType, ownerId) => {
  const row = await Photo.findOne({ where: { ownerType, ownerId }, order: [["takenAt", "ASC"]] });
  return row ? serializePhoto(row) : null;
};

/** Batch-fetches photos for many owners of one type, grouped by ownerId — avoids N+1 queries in list endpoints. */
const getPhotosByOwners = async (ownerType, ownerIds) => {
  if (!ownerIds.length) return {};
  const rows = await Photo.findAll({
    where: { ownerType, ownerId: ownerIds },
    order: [["takenAt", "ASC"]],
  });
  const map = {};
  for (const row of rows) {
    if (!map[row.ownerId]) map[row.ownerId] = [];
    map[row.ownerId].push(serializePhoto(row));
  }
  return map;
};

module.exports = { savePhotos, getPhotos, getSinglePhoto, getPhotosByOwners };
