"use strict";

const TRUCK_TYPES = [
  "Dump Truck",
  "Trailer — Dump",
  "Trailer — Flatbed",
  "Roll-Off",
  "Knuckleboom",
  "Other",
];

module.exports = (sequelize, DataTypes) => {
  const Truck = sequelize.define(
    "Truck",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      contractId: { type: DataTypes.UUID, allowNull: true },
      barcode: { type: DataTypes.STRING, allowNull: false, unique: true },
      contractor: { type: DataTypes.STRING, allowNull: false },
      truckType: {
        type: DataTypes.ENUM(...TRUCK_TYPES),
        allowNull: false,
      },
      bedLengthFt: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
      bedWidthFt: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
      bedDepthFt: { type: DataTypes.DECIMAL(8, 2), allowNull: false },
      isIrregularBed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      bedShapeNotes: { type: DataTypes.TEXT, allowNull: true },
      certifiedCapacityCyd: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
      lat: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      lng: { type: DataTypes.DECIMAL(10, 7), allowNull: true },
      address: { type: DataTypes.STRING, allowNull: true },
      signature: { type: DataTypes.TEXT, allowNull: false },
      certifiedByUserId: { type: DataTypes.UUID, allowNull: false },
      certifiedAt: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "trucks", underscored: true },
  );

  Truck.TRUCK_TYPES = TRUCK_TYPES;

  Truck.associate = (models) => {
    Truck.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
    Truck.belongsTo(models.Contract, { foreignKey: "contract_id", as: "contract" });
    Truck.belongsTo(models.User, { foreignKey: "certified_by_user_id", as: "certifiedBy" });
    Truck.hasMany(models.TruckReduction, { foreignKey: "truck_id", as: "reductions" });
    Truck.hasMany(models.HaulTicketLoadSection, { foreignKey: "truck_id", as: "loadSections" });
  };

  return Truck;
};
