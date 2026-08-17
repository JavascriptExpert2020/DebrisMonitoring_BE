"use strict";

const { PROJECT_1_ID, PROJECT_2_ID } = require("./20260812090000-demo-projects");
const { DEBRIS_TYPES } = require("./20260812090002-demo-setup-data");
const crypto = require("crypto");
const { placeholderPhotoUrl } = require("../helpers/placeholderImage");
const { getSizeBracketLabel } = require("../helpers/sizeBracket");

const userIdByEmail = async (queryInterface, email) => {
  const [[row]] = await queryInterface.sequelize.query("SELECT id FROM users WHERE email = :email", {
    replacements: { email },
  });
  return row.id;
};

const HTS_1 = "e1111111-0000-4000-8000-000000000001"; // HazardousTree, Pending
const HTS_2 = "e1111111-0000-4000-8000-000000000002"; // Limb, Approved
const HTS_3 = "e1111111-0000-4000-8000-000000000003"; // Stump, with fill, Pending
const HTS_4 = "e2222222-0000-4000-8000-000000000001"; // HazardousTree (project 2), Pending

const photoRow = (ownerType, ownerId, seed, caption, takenAt) => ({
  id: crypto.randomUUID(),
  owner_type: ownerType,
  owner_id: ownerId,
  url: placeholderPhotoUrl(seed, caption),
  caption,
  taken_at: takenAt,
  created_at: takenAt,
  updated_at: takenAt,
});

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const theo = await userIdByEmail(queryInterface, "theo.kim@beacon.com");
    const beth = await userIdByEmail(queryInterface, "beth.alvarez@beacon.com");

    const hazardP1 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_1_ID && d.category === "Hazardous Tree").id;
    const limbP1 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_1_ID && d.category === "Limb").id;
    const stumpP1 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_1_ID && d.category === "Stump").id;
    const hazardP2 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_2_ID && d.category === "Hazardous Tree").id;

    await queryInterface.bulkInsert("hts_tickets", [
      {
        id: HTS_1, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-HTS-008901", type: "HazardousTree",
        diameter_inches: 20, size_bracket: getSizeBracketLabel(20), lat: 27.9509, lng: -82.4571, address: "Zone 4 — Riverside District",
        debris_type_id: hazardP1, monitor_user_id: theo, signature: "T. Kim", timestamp: "2026-06-17T09:00:00Z",
        review_status: "Pending", created_at: now, updated_at: now,
      },
      {
        id: HTS_2, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-HTS-008902", type: "Limb",
        diameter_inches: 8, size_bracket: getSizeBracketLabel(8), lat: 27.951, lng: -82.457, address: "Zone 4 — Riverside District",
        debris_type_id: limbP1, monitor_user_id: theo, signature: "T. Kim", timestamp: "2026-06-17T09:30:00Z",
        review_status: "Approved", created_at: now, updated_at: now,
      },
      {
        id: HTS_3, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-HTS-008903", type: "Stump",
        diameter_inches: 30, size_bracket: getSizeBracketLabel(30), lat: 27.9511, lng: -82.4569, address: "Zone 4 — Riverside District",
        debris_type_id: stumpP1, monitor_user_id: theo, signature: "T. Kim", timestamp: "2026-06-17T10:00:00Z",
        review_status: "Pending", stump_fill_dirt_volume_cyd: 2.5, created_at: now, updated_at: now,
      },
      {
        id: HTS_4, project_id: PROJECT_2_ID, paper_ticket_barcode: "PT-HTS-008904", type: "HazardousTree",
        diameter_inches: 40, size_bracket: getSizeBracketLabel(40), lat: 30.4516, lng: -91.187, address: "Zone 1 — Parish Central",
        debris_type_id: hazardP2, monitor_user_id: beth, signature: "B. Alvarez", timestamp: "2026-07-11T09:00:00Z",
        review_status: "Pending", created_at: now, updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert("photos", [
      photoRow("hts_hazard", HTS_1, "hts-8901-hazard", "Hazard", "2026-06-17T09:00:00Z"),
      photoRow("hts_threat", HTS_1, "hts-8901-threat", "Threat", "2026-06-17T09:00:00Z"),
      photoRow("hts_size", HTS_1, "hts-8901-size", "Size", "2026-06-17T09:00:00Z"),
      photoRow("hts_hazard", HTS_2, "hts-8902-hazard", "Hazard", "2026-06-17T09:30:00Z"),
      photoRow("hts_threat", HTS_2, "hts-8902-threat", "Threat", "2026-06-17T09:30:00Z"),
      photoRow("hts_size", HTS_2, "hts-8902-size", "Size", "2026-06-17T09:30:00Z"),
      photoRow("hts_hazard", HTS_3, "hts-8903-hazard", "Hazard", "2026-06-17T10:00:00Z"),
      photoRow("hts_threat", HTS_3, "hts-8903-threat", "Threat", "2026-06-17T10:00:00Z"),
      photoRow("hts_size", HTS_3, "hts-8903-size", "Size", "2026-06-17T10:00:00Z"),
      photoRow("hts_stump_fill", HTS_3, "hts-8903-fill", "Stump Fill", "2026-06-18T08:00:00Z"),
      photoRow("hts_hazard", HTS_4, "hts-8904-hazard", "Hazard", "2026-07-11T09:00:00Z"),
      photoRow("hts_threat", HTS_4, "hts-8904-threat", "Threat", "2026-07-11T09:00:00Z"),
      photoRow("hts_size", HTS_4, "hts-8904-size", "Size", "2026-07-11T09:00:00Z"),
    ]);
  },

  down: async (queryInterface) => {
    const ids = [HTS_1, HTS_2, HTS_3, HTS_4];
    await queryInterface.bulkDelete("photos", {
      owner_type: ["hts_hazard", "hts_threat", "hts_size", "hts_stump_fill"],
      owner_id: ids,
    });
    await queryInterface.bulkDelete("hts_tickets", { id: ids });
  },
};

module.exports.HTS_1 = HTS_1;
module.exports.HTS_2 = HTS_2;
module.exports.HTS_3 = HTS_3;
module.exports.HTS_4 = HTS_4;
