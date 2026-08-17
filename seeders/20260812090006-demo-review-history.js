"use strict";

const { TICKET_A, TICKET_E } = require("./20260812090004-demo-haul-tickets");
const { HTS_2 } = require("./20260812090005-demo-hts-tickets");

const userIdByEmail = async (queryInterface, email) => {
  const [[row]] = await queryInterface.sequelize.query("SELECT id FROM users WHERE email = :email", {
    replacements: { email },
  });
  return row.id;
};

module.exports = {
  up: async (queryInterface) => {
    const now = new Date();
    const marcus = await userIdByEmail(queryInterface, "marcus.ito@beacon.com");

    await queryInterface.bulkInsert("review_history_entries", [
      {
        id: "f1111111-0000-4000-8000-000000000001",
        record_type: "HaulTicket",
        haul_ticket_id: TICKET_A,
        action: "Approve",
        actor_user_id: marcus,
        timestamp: "2026-06-16T09:00:00Z",
        note: "Matches field photos, approved for invoicing.",
        created_at: now,
      },
      {
        id: "f1111111-0000-4000-8000-000000000002",
        record_type: "HaulTicket",
        haul_ticket_id: TICKET_E,
        action: "Flag",
        actor_user_id: marcus,
        timestamp: "2026-06-17T09:00:00Z",
        note: "Fill percentage looks high for this debris type — double-checking with tower crew.",
        created_at: now,
      },
      {
        id: "f1111111-0000-4000-8000-000000000003",
        record_type: "HtsTicket",
        hts_ticket_id: HTS_2,
        action: "Approve",
        actor_user_id: marcus,
        timestamp: "2026-06-18T09:00:00Z",
        note: null,
        created_at: now,
      },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete("review_history_entries", {
      id: [
        "f1111111-0000-4000-8000-000000000001",
        "f1111111-0000-4000-8000-000000000002",
        "f1111111-0000-4000-8000-000000000003",
      ],
    });
  },
};
