"use strict";

module.exports = (sequelize, DataTypes) => {
  const HaulTicket = sequelize.define(
    "HaulTicket",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      paperTicketBarcode: { type: DataTypes.STRING, allowNull: false },
      status: {
        type: DataTypes.ENUM("Complete", "TowerPending", "ReconciliationRequired"),
        allowNull: false,
        defaultValue: "TowerPending",
      },
      reviewStatus: {
        type: DataTypes.ENUM("Pending", "Approved", "Rejected", "Flagged", "Closed"),
        allowNull: false,
        defaultValue: "Pending",
      },
      computedQuantityCyd: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
    },
    { tableName: "haul_tickets", underscored: true },
  );

  HaulTicket.associate = (models) => {
    HaulTicket.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
    HaulTicket.hasOne(models.HaulTicketLoadSection, { foreignKey: "haul_ticket_id", as: "loadSection" });
    HaulTicket.hasOne(models.HaulTicketMeasureSection, {
      foreignKey: "haul_ticket_id",
      as: "measureSection",
    });
    HaulTicket.hasOne(models.HaulTicketDisposalSection, {
      foreignKey: "haul_ticket_id",
      as: "disposalSection",
    });
    HaulTicket.hasMany(models.HaulTicketSectionVersion, {
      foreignKey: "haul_ticket_id",
      as: "previousVersions",
    });
    HaulTicket.hasMany(models.ReviewHistoryEntry, { foreignKey: "haul_ticket_id", as: "reviewHistory" });
    HaulTicket.belongsToMany(models.ReconciliationItem, {
      through: models.ReconciliationItemTicket,
      foreignKey: "haul_ticket_id",
      otherKey: "reconciliation_item_id",
      as: "reconciliationItems",
    });
  };

  return HaulTicket;
};
