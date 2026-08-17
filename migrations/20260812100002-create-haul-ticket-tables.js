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
    await queryInterface.createTable("haul_tickets", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      paper_ticket_barcode: { type: Sequelize.STRING, allowNull: false },
      status: {
        type: Sequelize.ENUM("Complete", "TowerPending", "ReconciliationRequired"),
        allowNull: false,
        defaultValue: "TowerPending",
      },
      review_status: {
        type: Sequelize.ENUM("Pending", "Approved", "Rejected", "Flagged", "Closed"),
        allowNull: false,
        defaultValue: "Pending",
      },
      computed_quantity_cyd: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      ...timestamps(Sequelize),
    });
    await queryInterface.addIndex("haul_tickets", ["project_id", "paper_ticket_barcode"]);

    await queryInterface.createTable("haul_ticket_load_sections", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      truck_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "trucks", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      debris_type_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "debris_types", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      lat: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      lng: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      address: { type: Sequelize.STRING, allowNull: true },
      monitor_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      signature: { type: Sequelize.TEXT, allowNull: false },
      timestamp: { type: Sequelize.DATE, allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("haul_ticket_measure_sections", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      full_percent: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      dump_site_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "sites", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      lat: { type: Sequelize.DECIMAL(10, 7), allowNull: true },
      lng: { type: Sequelize.DECIMAL(10, 7), allowNull: true },
      address: { type: Sequelize.STRING, allowNull: true },
      monitor_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      signature: { type: Sequelize.TEXT, allowNull: false },
      timestamp: { type: Sequelize.DATE, allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("haul_ticket_disposal_sections", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        unique: true,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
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
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("haul_ticket_section_versions", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      section: { type: Sequelize.ENUM("load", "measure", "disposal"), allowNull: false },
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
    await queryInterface.dropTable("haul_ticket_section_versions");
    await queryInterface.dropTable("haul_ticket_disposal_sections");
    await queryInterface.dropTable("haul_ticket_measure_sections");
    await queryInterface.dropTable("haul_ticket_load_sections");
    await queryInterface.dropTable("haul_tickets");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_haul_ticket_section_versions_section";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_haul_tickets_review_status";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_haul_tickets_status";');
  },
};
