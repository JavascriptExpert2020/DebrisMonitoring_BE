"use strict";

module.exports = (sequelize, DataTypes) => {
  const TruckReduction = sequelize.define(
    "TruckReduction",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      truckId: { type: DataTypes.UUID, allowNull: false },
      reason: { type: DataTypes.STRING, allowNull: false },
      percent: { type: DataTypes.DECIMAL(5, 2), allowNull: false },
    },
    { tableName: "truck_reductions", underscored: true },
  );

  TruckReduction.associate = (models) => {
    TruckReduction.belongsTo(models.Truck, { foreignKey: "truck_id", as: "truck" });
  };

  return TruckReduction;
};
