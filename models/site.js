"use strict";

const TYPES = ["WorkZone", "DumpSite"];

module.exports = (sequelize, DataTypes) => {
  const Site = sequelize.define(
    "Site",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      type: { type: DataTypes.ENUM(...TYPES), allowNull: false },
      lat: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      lng: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      address: { type: DataTypes.STRING, allowNull: true },
    },
    { tableName: "sites", underscored: true },
  );

  Site.TYPES = TYPES;

  Site.associate = (models) => {
    Site.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
  };

  return Site;
};
