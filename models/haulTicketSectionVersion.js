"use strict";

module.exports = (sequelize, DataTypes) => {
  const HaulTicketSectionVersion = sequelize.define(
    "HaulTicketSectionVersion",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      haulTicketId: { type: DataTypes.UUID, allowNull: false },
      section: { type: DataTypes.ENUM("load", "measure", "disposal"), allowNull: false },
      data: { type: DataTypes.JSONB, allowNull: false },
      supersededAt: { type: DataTypes.DATE, allowNull: false },
      supersededByUserId: { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: "haul_ticket_section_versions", underscored: true, updatedAt: false },
  );

  HaulTicketSectionVersion.associate = (models) => {
    HaulTicketSectionVersion.belongsTo(models.HaulTicket, {
      foreignKey: "haul_ticket_id",
      as: "haulTicket",
    });
    HaulTicketSectionVersion.belongsTo(models.User, {
      foreignKey: "superseded_by_user_id",
      as: "supersededBy",
    });
  };

  return HaulTicketSectionVersion;
};
