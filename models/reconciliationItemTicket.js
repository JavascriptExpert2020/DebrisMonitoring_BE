"use strict";

module.exports = (sequelize, DataTypes) => {
  const ReconciliationItemTicket = sequelize.define(
    "ReconciliationItemTicket",
    {
      reconciliationItemId: { type: DataTypes.UUID, primaryKey: true },
      haulTicketId: { type: DataTypes.UUID, primaryKey: true },
    },
    { tableName: "reconciliation_item_tickets", underscored: true, updatedAt: false },
  );

  return ReconciliationItemTicket;
};
