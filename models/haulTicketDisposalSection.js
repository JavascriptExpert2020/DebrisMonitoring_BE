"use strict";

module.exports = (sequelize, DataTypes) => {
  const HaulTicketDisposalSection = sequelize.define(
    "HaulTicketDisposalSection",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      haulTicketId: { type: DataTypes.UUID, allowNull: false, unique: true },
      monitorUserId: { type: DataTypes.UUID, allowNull: false },
      signature: { type: DataTypes.TEXT, allowNull: false },
      timestamp: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "haul_ticket_disposal_sections", underscored: true },
  );

  HaulTicketDisposalSection.associate = (models) => {
    HaulTicketDisposalSection.belongsTo(models.HaulTicket, {
      foreignKey: "haul_ticket_id",
      as: "haulTicket",
    });
    HaulTicketDisposalSection.belongsTo(models.User, { foreignKey: "monitor_user_id", as: "monitor" });
  };

  return HaulTicketDisposalSection;
};
