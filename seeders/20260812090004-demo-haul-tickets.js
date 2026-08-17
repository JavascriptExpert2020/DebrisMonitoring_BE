"use strict";

const { PROJECT_1_ID, PROJECT_2_ID } = require("./20260812090000-demo-projects");
const { DEBRIS_TYPES, SITES } = require("./20260812090002-demo-setup-data");
const { TRUCK_1_ID, TRUCK_2_ID, TRUCK_3_ID, TRUCK_4_ID } = require("./20260812090003-demo-trucks");
const crypto = require("crypto");
const { placeholderPhotoUrl } = require("../helpers/placeholderImage");

const userIdByEmail = async (queryInterface, email) => {
  const [[row]] = await queryInterface.sequelize.query("SELECT id FROM users WHERE email = :email", {
    replacements: { email },
  });
  return row.id;
};

const TICKET_A = "91111111-0000-4000-8000-00000000000a"; // Complete, Approved
const TICKET_B = "91111111-0000-4000-8000-00000000000b"; // TowerPending (load only)
const TICKET_C = "91111111-0000-4000-8000-00000000000c"; // ReconciliationRequired orphan (measure only)
const TICKET_D = "92222222-0000-4000-8000-00000000000d"; // Complete, Pending review
const TICKET_E = "91111111-0000-4000-8000-00000000000e"; // Complete, Flagged

const RECON_ITEM_1 = "a1111111-0000-4000-8000-000000000001";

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
    const sam = await userIdByEmail(queryInterface, "sam.okafor@beacon.com");
    const lena = await userIdByEmail(queryInterface, "lena.brooks@beacon.com");
    const nina = await userIdByEmail(queryInterface, "nina.castillo@beacon.com");
    const owen = await userIdByEmail(queryInterface, "owen.marsh@beacon.com");

    const debrisVegP1 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_1_ID && d.category === "Vegetative").id;
    const debrisCdP1 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_1_ID && d.category === "Construction & Demolition").id;
    const debrisVegP2 = DEBRIS_TYPES.find((d) => d.projectId === PROJECT_2_ID && d.category === "Vegetative").id;
    const dumpSiteP1 = SITES.find((s) => s.projectId === PROJECT_1_ID && s.type === "DumpSite").id;
    const dumpSiteP2 = SITES.find((s) => s.projectId === PROJECT_2_ID && s.type === "DumpSite").id;

    await queryInterface.bulkInsert("haul_tickets", [
      { id: TICKET_A, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-000451", status: "Complete", review_status: "Approved", computed_quantity_cyd: 27, created_at: now, updated_at: now },
      { id: TICKET_B, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-000452", status: "TowerPending", review_status: "Pending", computed_quantity_cyd: null, created_at: now, updated_at: now },
      { id: TICKET_C, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-000453", status: "ReconciliationRequired", review_status: "Pending", computed_quantity_cyd: null, created_at: now, updated_at: now },
      { id: TICKET_D, project_id: PROJECT_2_ID, paper_ticket_barcode: "PT-000454", status: "Complete", review_status: "Pending", computed_quantity_cyd: 18.7, created_at: now, updated_at: now },
      { id: TICKET_E, project_id: PROJECT_1_ID, paper_ticket_barcode: "PT-000455", status: "Complete", review_status: "Flagged", computed_quantity_cyd: 18, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("haul_ticket_load_sections", [
      { id: "b1111111-0000-4000-8000-00000000000a", haul_ticket_id: TICKET_A, truck_id: TRUCK_1_ID, debris_type_id: debrisVegP1, lat: 27.951, lng: -82.4575, address: "Zone 4 — Riverside District", monitor_user_id: sam, signature: "S. Okafor", timestamp: "2026-06-15T08:00:00Z", created_at: now, updated_at: now },
      { id: "b1111111-0000-4000-8000-00000000000b", haul_ticket_id: TICKET_B, truck_id: TRUCK_2_ID, debris_type_id: debrisCdP1, lat: 27.952, lng: -82.4568, address: "Zone 4 — Riverside District", monitor_user_id: sam, signature: "S. Okafor", timestamp: "2026-06-15T08:30:00Z", created_at: now, updated_at: now },
      { id: "b2222222-0000-4000-8000-00000000000d", haul_ticket_id: TICKET_D, truck_id: TRUCK_4_ID, debris_type_id: debrisVegP2, lat: 30.4517, lng: -91.1869, address: "Zone 1 — Parish Central", monitor_user_id: nina, signature: "N. Castillo", timestamp: "2026-07-10T08:00:00Z", created_at: now, updated_at: now },
      { id: "b1111111-0000-4000-8000-00000000000e", haul_ticket_id: TICKET_E, truck_id: TRUCK_3_ID, debris_type_id: debrisCdP1, lat: 27.9508, lng: -82.457, address: "Zone 4 — Riverside District", monitor_user_id: sam, signature: "S. Okafor", timestamp: "2026-06-16T09:00:00Z", created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("haul_ticket_measure_sections", [
      { id: "c1111111-0000-4000-8000-00000000000a", haul_ticket_id: TICKET_A, full_percent: 90, dump_site_id: dumpSiteP1, lat: 27.9701, lng: -82.4321, address: "County Road 12 Debris Yard", monitor_user_id: lena, signature: "L. Brooks", timestamp: "2026-06-15T10:00:00Z", created_at: now, updated_at: now },
      { id: "c1111111-0000-4000-8000-00000000000c", haul_ticket_id: TICKET_C, full_percent: 75, dump_site_id: dumpSiteP1, lat: 27.9702, lng: -82.4319, address: "County Road 12 Debris Yard", monitor_user_id: lena, signature: "L. Brooks", timestamp: "2026-06-15T11:00:00Z", created_at: now, updated_at: now },
      { id: "c2222222-0000-4000-8000-00000000000d", haul_ticket_id: TICKET_D, full_percent: 85, dump_site_id: dumpSiteP2, lat: 30.4604, lng: -91.1542, address: "Route 8 Temporary Dump Site", monitor_user_id: owen, signature: "O. Marsh", timestamp: "2026-07-10T10:30:00Z", created_at: now, updated_at: now },
      { id: "c1111111-0000-4000-8000-00000000000e", haul_ticket_id: TICKET_E, full_percent: 100, dump_site_id: dumpSiteP1, lat: 27.9703, lng: -82.4318, address: "County Road 12 Debris Yard", monitor_user_id: lena, signature: "L. Brooks", timestamp: "2026-06-16T11:00:00Z", created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("haul_ticket_disposal_sections", [
      { id: "d1111111-0000-4000-8000-00000000000a", haul_ticket_id: TICKET_A, monitor_user_id: lena, signature: "L. Brooks", timestamp: "2026-06-15T10:15:00Z", created_at: now, updated_at: now },
      { id: "d2222222-0000-4000-8000-00000000000d", haul_ticket_id: TICKET_D, monitor_user_id: owen, signature: "O. Marsh", timestamp: "2026-07-10T10:45:00Z", created_at: now, updated_at: now },
      { id: "d1111111-0000-4000-8000-00000000000e", haul_ticket_id: TICKET_E, monitor_user_id: lena, signature: "L. Brooks", timestamp: "2026-06-16T11:15:00Z", created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("photos", [
      photoRow("haul_load", TICKET_A, "PT-000451-load", "Load", "2026-06-15T08:00:00Z"),
      photoRow("haul_measure", TICKET_A, "PT-000451-measure", "Measure", "2026-06-15T10:00:00Z"),
      photoRow("haul_disposal", TICKET_A, "PT-000451-disposal", "Disposal", "2026-06-15T10:15:00Z"),
      photoRow("haul_load", TICKET_B, "PT-000452-load", "Load", "2026-06-15T08:30:00Z"),
      photoRow("haul_measure", TICKET_C, "PT-000453-measure", "Measure", "2026-06-15T11:00:00Z"),
      photoRow("haul_load", TICKET_D, "PT-000454-load", "Load", "2026-07-10T08:00:00Z"),
      photoRow("haul_measure", TICKET_D, "PT-000454-measure", "Measure", "2026-07-10T10:30:00Z"),
      photoRow("haul_disposal", TICKET_D, "PT-000454-disposal", "Disposal", "2026-07-10T10:45:00Z"),
      photoRow("haul_load", TICKET_E, "PT-000455-load", "Load", "2026-06-16T09:00:00Z"),
      photoRow("haul_measure", TICKET_E, "PT-000455-measure", "Measure", "2026-06-16T11:00:00Z"),
      photoRow("haul_disposal", TICKET_E, "PT-000455-disposal", "Disposal", "2026-06-16T11:15:00Z"),
    ]);

    await queryInterface.bulkInsert("reconciliation_items", [
      {
        id: RECON_ITEM_1,
        reason: "Paper ticket PT-000453 has a Measure record but no matching Load record — likely a mistyped barcode.",
        suggested_match: false,
        status: "Open",
        created_at: now,
        updated_at: now,
      },
    ]);
    await queryInterface.bulkInsert("reconciliation_item_tickets", [
      { reconciliation_item_id: RECON_ITEM_1, haul_ticket_id: TICKET_C, created_at: now },
    ]);
  },

  down: async (queryInterface) => {
    const ids = [TICKET_A, TICKET_B, TICKET_C, TICKET_D, TICKET_E];
    await queryInterface.bulkDelete("reconciliation_item_tickets", { reconciliation_item_id: RECON_ITEM_1 });
    await queryInterface.bulkDelete("reconciliation_items", { id: RECON_ITEM_1 });
    await queryInterface.bulkDelete("photos", {
      owner_type: ["haul_load", "haul_measure", "haul_disposal"],
      owner_id: ids,
    });
    await queryInterface.bulkDelete("haul_ticket_disposal_sections", { haul_ticket_id: ids });
    await queryInterface.bulkDelete("haul_ticket_measure_sections", { haul_ticket_id: ids });
    await queryInterface.bulkDelete("haul_ticket_load_sections", { haul_ticket_id: ids });
    await queryInterface.bulkDelete("haul_tickets", { id: ids });
  },
};

module.exports.TICKET_A = TICKET_A;
module.exports.TICKET_B = TICKET_B;
module.exports.TICKET_C = TICKET_C;
module.exports.TICKET_D = TICKET_D;
module.exports.TICKET_E = TICKET_E;
