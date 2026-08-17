"use strict";

/**
 * Mirrors the frontend's src/lib/projectScope.ts: Administrator is
 * unrestricted (returns null), everyone else is limited to the projects
 * they're assigned to via user_projects. req.user must have been loaded
 * with its `projects` association (see middleware/auth.js).
 */
const getAccessibleProjectIds = (user) => {
  if (user.role === "Administrator") return null;
  return (user.projects || []).map((p) => p.id);
};

const canAccessProject = (user, projectId) => {
  const scope = getAccessibleProjectIds(user);
  return scope === null || scope.includes(projectId);
};

/** Sequelize `where` fragment restricting `attribute` to the caller's accessible projects. */
const projectScopeWhere = (user, attribute = "projectId") => {
  const scope = getAccessibleProjectIds(user);
  return scope === null ? {} : { [attribute]: scope };
};

module.exports = { getAccessibleProjectIds, canAccessProject, projectScopeWhere };
