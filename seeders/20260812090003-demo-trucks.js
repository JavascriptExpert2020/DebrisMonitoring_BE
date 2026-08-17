"use strict";

const { PROJECT_1_ID, PROJECT_2_ID } = require("./20260812090000-demo-projects");
const { CONTRACTS } = require("./20260812090002-demo-setup-data");
const crypto = require("crypto");
const { placeholderPhotoUrl } = require("../helpers/placeholderImage");

const TRUCK_1_ID = "71111111-0000-4000-8000-000000000001";
const TRUCK_2_ID = "71111111-0000-4000-8000-000000000002";
const TRUCK_3_ID = "71111111-0000-4000-8000-000000000003";
const TRUCK_4_ID = "72222222-0000-4000-8000-000000000001";

const userIdByEmail = async (queryInterface, email) => {
  const [[row]] = await queryInterface.sequelize.query(
    "SELECT id FROM users WHERE email = :email",
    { replacements: { email } },
  );
  return row.id;
};

const truckPhotoRows = (ownerId, barcode, takenAt) =>
  ["Front", "Rear", "Left Side", "Right Side"].map((side) => ({
    id: crypto.randomUUID(),
    owner_type: "truck",
    owner_id: ownerId,
    url: placeholderPhotoUrl(`${barcode}-${side}`, `${barcode} — ${side}`),
    caption: side,
    taken_at: takenAt,
    created_at: takenAt,
    updated_at: takenAt,
  }));

module.exports = {
  up: async (queryInterface) => {
    const rayId = await userIdByEmail(queryInterface, "ray.delgado@beacon.com");
    const jordanId = await userIdByEmail(queryInterface, "jordan.reyes@beacon.com");
    const contract1 = CONTRACTS[0];
    const contract2 = CONTRACTS[1];
    const contract3 = CONTRACTS[2];

    const trucks = [
      {
        id: TRUCK_1_ID,
        project_id: PROJECT_1_ID,
        contract_id: contract1.id,
        barcode: "TRK-10045",
        contractor: contract1.contractor,
        truck_type: "Dump Truck",
        bed_length_ft: 20,
        bed_width_ft: 8,
        bed_depth_ft: 5,
        is_irregular_bed: false,
        certified_capacity_cyd: 30,
        lat: 30.4515,
        lng: -91.1871,
        address: "Beacon Debris Removal LLC yard",
        signature: "R. Delgado",
        certified_by_user_id: rayId,
        certified_at: "2026-06-10T09:00:00Z",
      },
      {
        id: TRUCK_2_ID,
        project_id: PROJECT_1_ID,
        contract_id: contract1.id,
        barcode: "TRK-10046",
        contractor: contract1.contractor,
        truck_type: "Dump Truck",
        bed_length_ft: 18,
        bed_width_ft: 8,
        bed_depth_ft: 4.5,
        is_irregular_bed: false,
        certified_capacity_cyd: 24,
        lat: 30.4515,
        lng: -91.1871,
        address: "Beacon Debris Removal LLC yard",
        signature: "R. Delgado",
        certified_by_user_id: rayId,
        certified_at: "2026-06-10T09:30:00Z",
      },
      {
        id: TRUCK_3_ID,
        project_id: PROJECT_1_ID,
        contract_id: contract2.id,
        barcode: "TRK-20011",
        contractor: contract2.contractor,
        truck_type: "Trailer — Dump",
        bed_length_ft: 16,
        bed_width_ft: 8,
        bed_depth_ft: 4,
        is_irregular_bed: true,
        bed_shape_notes: "Sloped front wall — usable volume is less than a straight box.",
        certified_capacity_cyd: 18,
        lat: 30.3745,
        lng: -91.0356,
        address: "Southline Hauling Co. yard",
        signature: "R. Delgado",
        certified_by_user_id: rayId,
        certified_at: "2026-06-11T14:00:00Z",
      },
      {
        id: TRUCK_4_ID,
        project_id: PROJECT_2_ID,
        contract_id: contract3.id,
        barcode: "TRK-30078",
        contractor: contract3.contractor,
        truck_type: "Roll-Off",
        bed_length_ft: 20,
        bed_width_ft: 8,
        bed_depth_ft: 4.5,
        is_irregular_bed: false,
        certified_capacity_cyd: 22,
        lat: 30.2241,
        lng: -92.0198,
        address: "Parish Rapid Response yard",
        signature: "J. Reyes",
        certified_by_user_id: jordanId,
        certified_at: "2026-07-05T10:00:00Z",
      },
    ];
    const now = new Date();
    await queryInterface.bulkInsert(
      "trucks",
      trucks.map((t) => ({ ...t, created_at: now, updated_at: now })),
    );

    await queryInterface.bulkInsert("truck_reductions", [
      { id: "81111111-0000-4000-8000-000000000001", truck_id: TRUCK_2_ID, reason: "No tailgate", percent: 10, created_at: now, updated_at: now },
      { id: "81111111-0000-4000-8000-000000000002", truck_id: TRUCK_3_ID, reason: "Hand-loaded", percent: 15, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("photos", [
      ...truckPhotoRows(TRUCK_1_ID, "TRK-10045", "2026-06-10T09:00:00Z"),
      ...truckPhotoRows(TRUCK_2_ID, "TRK-10046", "2026-06-10T09:30:00Z"),
      ...truckPhotoRows(TRUCK_3_ID, "TRK-20011", "2026-06-11T14:00:00Z"),
      ...truckPhotoRows(TRUCK_4_ID, "TRK-30078", "2026-07-05T10:00:00Z"),
    ]);
  },

  down: async (queryInterface) => {
    const ids = [TRUCK_1_ID, TRUCK_2_ID, TRUCK_3_ID, TRUCK_4_ID];
    await queryInterface.bulkDelete("photos", { owner_type: "truck", owner_id: ids });
    await queryInterface.bulkDelete("truck_reductions", { truck_id: ids });
    await queryInterface.bulkDelete("trucks", { id: ids });
  },
};

module.exports.TRUCK_1_ID = TRUCK_1_ID;
module.exports.TRUCK_2_ID = TRUCK_2_ID;
module.exports.TRUCK_3_ID = TRUCK_3_ID;
module.exports.TRUCK_4_ID = TRUCK_4_ID;
