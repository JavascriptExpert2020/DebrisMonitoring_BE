"use strict";

module.exports = (sequelize, DataTypes) => {
  const HtsTicketVersion = sequelize.define(
    "HtsTicketVersion",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      htsTicketId: { type: DataTypes.UUID, allowNull: false },
      data: { type: DataTypes.JSONB, allowNull: false },
      supersededAt: { type: DataTypes.DATE, allowNull: false },
      supersededByUserId: { type: DataTypes.UUID, allowNull: false },
    },
    { tableName: "hts_ticket_versions", underscored: true, updatedAt: false },
  );

  HtsTicketVersion.associate = (models) => {
    HtsTicketVersion.belongsTo(models.HtsTicket, { foreignKey: "hts_ticket_id", as: "htsTicket" });
    HtsTicketVersion.belongsTo(models.User, {
      foreignKey: "superseded_by_user_id",
      as: "supersededBy",
    });
  };

  return HtsTicketVersion;
};
