"use strict";

module.exports = (sequelize, DataTypes) => {
  const UserProject = sequelize.define(
    "UserProject",
    {
      userId: {
        type: DataTypes.UUID,
        primaryKey: true,
        field: "user_id",
      },
      projectId: {
        type: DataTypes.UUID,
        primaryKey: true,
        field: "project_id",
      },
    },
    {
      tableName: "user_projects",
      underscored: true,
    },
  );

  return UserProject;
};
