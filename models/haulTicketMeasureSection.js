"use strict";

module.exports = (sequelize, DataTypes) => {
  const HaulTicketMeasureSection = sequelize.define(
    "HaulTicketMeasureSection",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      haulTicketId: { type: DataTypes.UUID, allowNull: false, unique: true },
      fullPercent: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
      dumpSiteId: { type: DataTypes.UUID, allowNull: true },
      lat: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      lng: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      address: { type: DataTypes.STRING, allowNull: true },
      monitorUserId: { type: DataTypes.UUID, allowNull: false },
      signature: { type: DataTypes.TEXT, allowNull: false },
      timestamp: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "haul_ticket_measure_sections", underscored: true },
  );

  HaulTicketMeasureSection.associate = (models) => {
    HaulTicketMeasureSection.belongsTo(models.HaulTicket, {
      foreignKey: "haul_ticket_id",
      as: "haulTicket",
    });
    HaulTicketMeasureSection.belongsTo(models.Site, { foreignKey: "dump_site_id", as: "dumpSite" });
    HaulTicketMeasureSection.belongsTo(models.User, { foreignKey: "monitor_user_id", as: "monitor" });
  };

  return HaulTicketMeasureSection;
};
