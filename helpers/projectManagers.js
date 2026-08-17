"use strict";

const { User, Project } = require("../models");

/** projectId -> [userId, ...] for every ProjectManager assigned to each project (via user_projects). */
const getProjectManagerIdsMap = async (projectIds) => {
  if (!projectIds.length) return {};
  const pms = await User.findAll({
    where: { role: "ProjectManager" },
    include: [
      {
        model: Project,
        as: "projects",
        where: { id: projectIds },
        attributes: ["id"],
        through: { attributes: [] },
      },
    ],
  });
  const map = {};
  for (const pm of pms) {
    for (const project of pm.projects) {
      if (!map[project.id]) map[project.id] = [];
      map[project.id].push(pm.id);
    }
  }
  return map;
};

module.exports = { getProjectManagerIdsMap };
