"use strict";

const CATEGORIES = ["Vegetative", "Construction & Demolition", "Hazardous Tree", "Limb", "Stump"];
const UNITS = ["cubic yard", "tree", "linear foot"];

module.exports = (sequelize, DataTypes) => {
  const DebrisType = sequelize.define(
    "DebrisType",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      name: { type: DataTypes.STRING, allowNull: false },
      category: { type: DataTypes.ENUM(...CATEGORIES), allowNull: false },
      unit: { type: DataTypes.ENUM(...UNITS), allowNull: false },
      unitRate: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    },
    { tableName: "debris_types", underscored: true },
  );

  DebrisType.CATEGORIES = CATEGORIES;
  DebrisType.UNITS = UNITS;

  DebrisType.associate = (models) => {
    DebrisType.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
  };

  return DebrisType;
};
