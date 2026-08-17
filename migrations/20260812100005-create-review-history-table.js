"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("review_history_entries", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      record_type: { type: Sequelize.ENUM("HaulTicket", "HtsTicket"), allowNull: false },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      hts_ticket_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "hts_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      action: {
        type: Sequelize.ENUM("Approve", "Reject", "Correction", "Flag", "Close"),
        allowNull: false,
      },
      actor_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      timestamp: { type: Sequelize.DATE, allowNull: false },
      note: { type: Sequelize.TEXT, allowNull: true },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("review_history_entries");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_review_history_entries_action";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_review_history_entries_record_type";');
  },
};
