"use strict";

module.exports = (sequelize, DataTypes) => {
  const Contract = sequelize.define(
    "Contract",
    {
      id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
      projectId: { type: DataTypes.UUID, allowNull: false },
      contractNumber: { type: DataTypes.STRING, allowNull: false },
      contractor: { type: DataTypes.STRING, allowNull: false },
      awardedAt: { type: DataTypes.DATE, allowNull: false },
    },
    { tableName: "contracts", underscored: true },
  );

  Contract.associate = (models) => {
    Contract.belongsTo(models.Project, { foreignKey: "project_id", as: "project" });
    Contract.hasMany(models.Truck, { foreignKey: "contract_id", as: "trucks" });
  };

  return Contract;
};
