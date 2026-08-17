"use strict";

const crypto = require("crypto");
const { hashPassword } = require("../helpers/password");
const { PROJECT_1_ID, PROJECT_2_ID } = require("./20260812090000-demo-projects");

// Shared password for every seeded test account — see backend README.
const TEST_PASSWORD = "Password123!";

const USERS = [
  { name: "Dana Whitfield", email: "dana.whitfield@beacon.com", role: "Administrator", projectIds: [] },
  { name: "Mo. S", email: "marcus.ito@beacon.com", role: "ProjectManager", projectIds: [PROJECT_1_ID] },
  { name: "Jane Doe", email: "priya.anand@beacon.com", role: "ProjectManager", projectIds: [PROJECT_2_ID] },
  { name: "Coastal County Auditor", email: "auditor@coastalcounty.gov", role: "ClientViewer", projectIds: [PROJECT_1_ID] },
  { name: "Ray Delgado", email: "ray.delgado@beacon.com", role: "TruckCertifier", projectIds: [PROJECT_1_ID] },
  { name: "Sam Okafor", email: "sam.okafor@beacon.com", role: "FieldMonitor", projectIds: [PROJECT_1_ID] },
  { name: "Lena Brooks", email: "lena.brooks@beacon.com", role: "TowerMonitor", projectIds: [PROJECT_1_ID] },
  { name: "Theo Kim", email: "theo.kim@beacon.com", role: "HtsMonitor", projectIds: [PROJECT_1_ID] },
  { name: "Jordan Reyes", email: "jordan.reyes@beacon.com", role: "TruckCertifier", projectIds: [PROJECT_2_ID] },
  { name: "Nina Castillo", email: "nina.castillo@beacon.com", role: "FieldMonitor", projectIds: [PROJECT_2_ID] },
  { name: "Owen Marsh", email: "owen.marsh@beacon.com", role: "TowerMonitor", projectIds: [PROJECT_2_ID] },
  { name: "Beth Alvarez", email: "beth.alvarez@beacon.com", role: "HtsMonitor", projectIds: [PROJECT_2_ID] },
];

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const passwordHash = hashPassword(TEST_PASSWORD);
    const usersWithIds = USERS.map((u) => ({ ...u, id: crypto.randomUUID() }));

    await queryInterface.bulkInsert(
      "users",
      usersWithIds.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        password_hash: passwordHash,
        role: u.role,
        active: true,
        created_at: now,
        updated_at: now,
      })),
    );

    const userProjectRows = usersWithIds.flatMap((u) =>
      u.projectIds.map((projectId) => ({
        user_id: u.id,
        project_id: projectId,
        created_at: now,
        updated_at: now,
      })),
    );
    if (userProjectRows.length > 0) {
      await queryInterface.bulkInsert("user_projects", userProjectRows);
    }
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("users", {
      email: USERS.map((u) => u.email),
    });
  },
};
