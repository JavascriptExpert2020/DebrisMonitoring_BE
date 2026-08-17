"use strict";

const PROJECT_1_ID = "11111111-1111-4111-8111-111111111111";
const PROJECT_2_ID = "22222222-2222-4222-8222-222222222222";

module.exports = {
  up: async (queryInterface) => {
    await queryInterface.bulkInsert("projects", [
      {
        id: PROJECT_1_ID,
        name: "Hurricane Elena Recovery — Coastal County",
        region: "Coastal County, FL",
        status: "Active",
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: PROJECT_2_ID,
        name: "Tropical Storm Marisol — Inland Parish",
        region: "Inland Parish, LA",
        status: "Active",
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("projects", {
      id: [PROJECT_1_ID, PROJECT_2_ID],
    });
  },
};

module.exports.PROJECT_1_ID = PROJECT_1_ID;
module.exports.PROJECT_2_ID = PROJECT_2_ID;
