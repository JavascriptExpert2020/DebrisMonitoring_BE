"use strict";

const ROLES = [
  "Administrator",
  "ProjectManager",
  "TruckCertifier",
  "FieldMonitor",
  "TowerMonitor",
  "HtsMonitor",
  "ClientViewer",
];

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: { type: DataTypes.STRING, allowNull: false },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      role: { type: DataTypes.ENUM(...ROLES), allowNull: false },
      active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      signatureDataUrl: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "users",
      underscored: true,
      defaultScope: {
        attributes: { exclude: ["passwordHash"] },
      },
      scopes: {
        withPassword: { attributes: { include: ["passwordHash"] } },
      },
    },
  );

  User.ROLES = ROLES;

  User.associate = (models) => {
    User.belongsToMany(models.Project, {
      through: models.UserProject,
      foreignKey: "user_id",
      otherKey: "project_id",
      as: "projects",
    });
    User.hasMany(models.Truck, { foreignKey: "certified_by_user_id", as: "certifiedTrucks" });
    User.hasMany(models.ReviewHistoryEntry, { foreignKey: "actor_user_id", as: "reviewActions" });
  };

  return User;
};
