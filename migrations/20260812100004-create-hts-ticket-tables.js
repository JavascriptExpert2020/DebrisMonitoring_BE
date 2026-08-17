"use strict";

const timestamps = (Sequelize) => ({
  created_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
  },
  updated_at: {
    type: Sequelize.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
  },
});

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("hts_tickets", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      paper_ticket_barcode: { type: Sequelize.STRING, allowNull: false },
      type: { type: Sequelize.ENUM("HazardousTree", "Limb", "Stump"), allowNull: false },
      diameter_inches: { type: Sequelize.DECIMAL(6, 2), allowNull: false },
      size_bracket: { type: Sequelize.STRING, allowNull: false },
      lat: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      lng: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      address: { type: Sequelize.STRING, allowNull: true },
      debris_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "debris_types", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      monitor_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      signature: { type: Sequelize.TEXT, allowNull: false },
      timestamp: { type: Sequelize.DATE, allowNull: false },
      review_status: {
        type: Sequelize.ENUM("Pending", "Approved", "Rejected", "Flagged", "Closed"),
        allowNull: false,
        defaultValue: "Pending",
      },
      stump_fill_dirt_volume_cyd: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      ...timestamps(Sequelize),
    });
    await queryInterface.addIndex("hts_tickets", ["project_id", "paper_ticket_barcode"]);

    await queryInterface.createTable("hts_ticket_versions", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      hts_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "hts_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      data: { type: Sequelize.JSONB, allowNull: false },
      superseded_at: { type: Sequelize.DATE, allowNull: false },
      superseded_by_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("hts_ticket_versions");
    await queryInterface.dropTable("hts_tickets");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_hts_tickets_review_status";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_hts_tickets_type";');
  },
};
