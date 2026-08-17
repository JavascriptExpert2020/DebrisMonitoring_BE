"use strict";

module.exports = (sequelize, DataTypes) => {
  const HaulTicketLoadSection = sequelize.define(
    "HaulTicketLoadSection",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      haulTicketId: { type: DataTypes.UUID, allowNull: false, unique: true },
      truckId: { type: DataTypes.UUID, allowNull: false },
      debrisTypeId: { type: DataTypes.UUID, allowNull: false },
      lat: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      lng: { type: DataTypes.DECIMAL(10, 7), allowNull: false },
      address: { type: DataTypes.STRING, allowNull: true },
      monitorUserId: { type: DataTypes.UUID, allowNull: false },
      signature: { type: DataTypes.TEXT, allowNull: false },
      timestamp: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "haul_ticket_load_sections", underscored: true },
  );

  HaulTicketLoadSection.associate = (models) => {
    HaulTicketLoadSection.belongsTo(models.HaulTicket, {
      foreignKey: "haul_ticket_id",
      as: "haulTicket",
    });
    HaulTicketLoadSection.belongsTo(models.Truck, { foreignKey: "truck_id", as: "truck" });
    HaulTicketLoadSection.belongsTo(models.DebrisType, {
      foreignKey: "debris_type_id",
      as: "debrisType",
    });
    HaulTicketLoadSection.belongsTo(models.User, { foreignKey: "monitor_user_id", as: "monitor" });
  };

  return HaulTicketLoadSection;
};
