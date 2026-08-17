"use strict";

const { PROJECT_1_ID, PROJECT_2_ID } = require("./20260812090000-demo-projects");

const CONTRACTS = [
  { id: "c1111111-1111-4111-8111-111111111101", projectId: PROJECT_1_ID, contractNumber: "FEMA-2026-0417", contractor: "Beacon Debris Removal LLC" },
  { id: "c1111111-1111-4111-8111-111111111102", projectId: PROJECT_1_ID, contractNumber: "FEMA-2026-0418", contractor: "Southline Hauling Co." },
  { id: "c2222222-2222-4222-8222-222222222201", projectId: PROJECT_2_ID, contractNumber: "FEMA-2026-0512", contractor: "Parish Rapid Response" },
];

const DEBRIS_TYPES = [
  { id: "d1111111-0000-4000-8000-000000000001", projectId: PROJECT_1_ID, name: "Vegetative Debris", category: "Vegetative", unit: "cubic yard", unitRate: 8.5 },
  { id: "d1111111-0000-4000-8000-000000000002", projectId: PROJECT_1_ID, name: "Construction & Demolition", category: "Construction & Demolition", unit: "cubic yard", unitRate: 11.25 },
  { id: "d1111111-0000-4000-8000-000000000003", projectId: PROJECT_1_ID, name: "Hazardous Tree", category: "Hazardous Tree", unit: "tree", unitRate: 350 },
  { id: "d1111111-0000-4000-8000-000000000004", projectId: PROJECT_1_ID, name: "Hanging Limb", category: "Limb", unit: "tree", unitRate: 175 },
  { id: "d1111111-0000-4000-8000-000000000005", projectId: PROJECT_1_ID, name: "Stump Removal", category: "Stump", unit: "tree", unitRate: 225 },
  { id: "d2222222-0000-4000-8000-000000000001", projectId: PROJECT_2_ID, name: "Vegetative Debris", category: "Vegetative", unit: "cubic yard", unitRate: 9.0 },
  { id: "d2222222-0000-4000-8000-000000000002", projectId: PROJECT_2_ID, name: "Construction & Demolition", category: "Construction & Demolition", unit: "cubic yard", unitRate: 12.0 },
  { id: "d2222222-0000-4000-8000-000000000003", projectId: PROJECT_2_ID, name: "Hazardous Tree", category: "Hazardous Tree", unit: "tree", unitRate: 365 },
  { id: "d2222222-0000-4000-8000-000000000004", projectId: PROJECT_2_ID, name: "Hanging Limb", category: "Limb", unit: "tree", unitRate: 180 },
  { id: "d2222222-0000-4000-8000-000000000005", projectId: PROJECT_2_ID, name: "Stump Removal", category: "Stump", unit: "tree", unitRate: 240 },
];

const SITES = [
  { id: "51111111-0000-4000-8000-000000000001", projectId: PROJECT_1_ID, name: "Zone 4 — Riverside District", type: "WorkZone", lat: 27.9506, lng: -82.4572, address: "Riverside District, Coastal County, FL" },
  { id: "51111111-0000-4000-8000-000000000002", projectId: PROJECT_1_ID, name: "County Road 12 Debris Yard", type: "DumpSite", lat: 27.9701, lng: -82.4321, address: "County Road 12, Coastal County, FL" },
  { id: "52222222-0000-4000-8000-000000000001", projectId: PROJECT_2_ID, name: "Zone 1 — Parish Central", type: "WorkZone", lat: 30.4515, lng: -91.1871, address: "Parish Central, Inland Parish, LA" },
  { id: "52222222-0000-4000-8000-000000000002", projectId: PROJECT_2_ID, name: "Route 8 Temporary Dump Site", type: "DumpSite", lat: 30.4602, lng: -91.1544, address: "Route 8, Inland Parish, LA" },
];

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    await queryInterface.bulkInsert(
      "contracts",
      CONTRACTS.map((c) => ({
        id: c.id,
        project_id: c.projectId,
        contract_number: c.contractNumber,
        contractor: c.contractor,
        awarded_at: now,
        created_at: now,
        updated_at: now,
      })),
    );
    await queryInterface.bulkInsert(
      "debris_types",
      DEBRIS_TYPES.map((d) => ({
        id: d.id,
        project_id: d.projectId,
        name: d.name,
        category: d.category,
        unit: d.unit,
        unit_rate: d.unitRate,
        created_at: now,
        updated_at: now,
      })),
    );
    await queryInterface.bulkInsert(
      "sites",
      SITES.map((s) => ({
        id: s.id,
        project_id: s.projectId,
        name: s.name,
        type: s.type,
        lat: s.lat,
        lng: s.lng,
        address: s.address,
        created_at: now,
        updated_at: now,
      })),
    );
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("sites", { id: SITES.map((s) => s.id) });
    await queryInterface.bulkDelete("debris_types", { id: DEBRIS_TYPES.map((d) => d.id) });
    await queryInterface.bulkDelete("contracts", { id: CONTRACTS.map((c) => c.id) });
  },
};

module.exports.CONTRACTS = CONTRACTS;
module.exports.DEBRIS_TYPES = DEBRIS_TYPES;
module.exports.SITES = SITES;
