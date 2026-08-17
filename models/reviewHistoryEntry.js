"use strict";

module.exports = (sequelize, DataTypes) => {
  const ReviewHistoryEntry = sequelize.define(
    "ReviewHistoryEntry",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      recordType: { type: DataTypes.ENUM("HaulTicket", "HtsTicket"), allowNull: false },
      haulTicketId: { type: DataTypes.UUID, allowNull: true },
      htsTicketId: { type: DataTypes.UUID, allowNull: true },
      action: {
        type: DataTypes.ENUM("Approve", "Reject", "Correction", "Flag", "Close"),
        allowNull: false,
      },
      actorUserId: { type: DataTypes.UUID, allowNull: false },
      timestamp: { type: DataTypes.DATE, allowNull: false },
      note: { type: DataTypes.TEXT, allowNull: true },
    },
    { tableName: "review_history_entries", underscored: true, updatedAt: false },
  );

  ReviewHistoryEntry.associate = (models) => {
    ReviewHistoryEntry.belongsTo(models.HaulTicket, { foreignKey: "haul_ticket_id", as: "haulTicket" });
    ReviewHistoryEntry.belongsTo(models.HtsTicket, { foreignKey: "hts_ticket_id", as: "htsTicket" });
    ReviewHistoryEntry.belongsTo(models.User, { foreignKey: "actor_user_id", as: "actor" });
  };

  return ReviewHistoryEntry;
};
