"use strict";

const STATUSES = ["Active", "Closed"];

module.exports = (sequelize, DataTypes) => {
  const Project = sequelize.define(
    "Project",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      region: { type: DataTypes.STRING, allowNull: true },
      status: {
        type: DataTypes.ENUM(...STATUSES),
        allowNull: false,
        defaultValue: "Active",
      },
    },
    {
      tableName: "projects",
      underscored: true,
    },
  );

  Project.STATUSES = STATUSES;

  Project.associate = (models) => {
    Project.belongsToMany(models.User, {
      through: models.UserProject,
      foreignKey: "project_id",
      otherKey: "user_id",
      as: "users",
    });
    Project.hasMany(models.Contract, { foreignKey: "project_id", as: "contracts" });
    Project.hasMany(models.DebrisType, { foreignKey: "project_id", as: "debrisTypes" });
    Project.hasMany(models.Site, { foreignKey: "project_id", as: "sites" });
    Project.hasMany(models.Truck, { foreignKey: "project_id", as: "trucks" });
    Project.hasMany(models.HaulTicket, { foreignKey: "project_id", as: "haulTickets" });
    Project.hasMany(models.HtsTicket, { foreignKey: "project_id", as: "htsTickets" });
  };

  return Project;
};
