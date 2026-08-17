"use strict";

module.exports = (sequelize, DataTypes) => {
  const ReconciliationItem = sequelize.define(
    "ReconciliationItem",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      reason: { type: DataTypes.STRING, allowNull: false },
      suggestedMatch: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: DataTypes.ENUM("Open", "Resolved"), allowNull: false, defaultValue: "Open" },
      resolvedByUserId: { type: DataTypes.UUID, allowNull: true },
      resolvedAt: { type: DataTypes.DATE, allowNull: true },
    },
    { tableName: "reconciliation_items", underscored: true },
  );

  ReconciliationItem.associate = (models) => {
    ReconciliationItem.belongsTo(models.User, { foreignKey: "resolved_by_user_id", as: "resolvedBy" });
    ReconciliationItem.belongsToMany(models.HaulTicket, {
      through: models.ReconciliationItemTicket,
      foreignKey: "reconciliation_item_id",
      otherKey: "haul_ticket_id",
      as: "haulTickets",
    });
  };

  return ReconciliationItem;
};
