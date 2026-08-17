"use strict";

const TYPES = ["HazardousTree", "Limb", "Stump"];

module.exports = (sequelize, DataTypes) => {
  const HtsTicket = sequelize.define(
    "HtsTicket",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      paperTicketBarcode: { type: DataTypes.STRING, allowNull: false },
      type: { type: DataTypes.ENUM(...TYPES), allowNull: false },
      diameterInches: { type: DataTypes.DECIMAL(6, 2), allowNull: false },
      sizeBracket: { type: DataTypes.STRING, allowNull: false },
      lat: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      lng: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      address: { type: DataTypes.STRING, allowNull: true },
      debrisTypeId: { type: DataTypes.UUID, allowNull: false },
      monitorUserId: { type: DataTypes.UUID, allowNull: false },
      signature: { type: DataTypes.TEXT, allowNull: false },
      timestamp: { type: DataTypes.DATE, allowNull: false },
      reviewStatus: {
        type: DataTypes.ENUM("Pending", "Approved", "Rejected", "Flagged", "Closed"),
        allowNull: false,
        defaultValue: "Pending",
      },
      stumpFillDirtVolumeCyd: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    },
    { tableName: "hts_tickets", underscored: true },
  );

  HtsTicket.TYPES = TYPES;

  HtsTicket.associate = (models) => {
    HtsTicket.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
    HtsTicket.belongsTo(models.DebrisType, { foreignKey: "debris_type_id", as: "debrisType" });
    HtsTicket.belongsTo(models.User, { foreignKey: "monitor_user_id", as: "monitor" });
    HtsTicket.hasMany(models.HtsTicketVersion, { foreignKey: "hts_ticket_id", as: "previousVersions" });
    HtsTicket.hasMany(models.ReviewHistoryEntry, { foreignKey: "hts_ticket_id", as: "reviewHistory" });
  };

  return HtsTicket;
};
