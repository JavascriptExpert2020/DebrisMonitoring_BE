"use strict";

/**
 * Polymorphic: ownerType identifies which entity/role owns the photo
 * (e.g. "truck", "haul_load", "haul_measure", "haul_disposal",
 * "hts_hazard", "hts_threat", "hts_size", "hts_stump_fill"), ownerId
 * points at that row's id. url currently stores the raw data: URL the
 * frontend captures client-side — swap for object-storage URLs later
 * without changing callers.
 */
module.exports = (sequelize, DataTypes) => {
  const Photo = sequelize.define(
    "Photo",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      ownerType: { type: DataTypes.STRING, allowNull: false },
      ownerId: { type: DataTypes.UUID, allowNull: false },
      url: { type: DataTypes.TEXT, allowNull: false },
      caption: { type: DataTypes.STRING, allowNull: true },
      takenAt: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "photos", underscored: true },
  );

  return Photo;
};
