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
    await queryInterface.createTable("reconciliation_items", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      reason: { type: Sequelize.STRING, allowNull: false },
      suggested_match: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: Sequelize.ENUM("Open", "Resolved"), allowNull: false, defaultValue: "Open" },
      resolved_by_user_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      resolved_at: { type: Sequelize.DATE, allowNull: true },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("reconciliation_item_tickets", {
      reconciliation_item_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: "reconciliation_items", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      haul_ticket_id: {
        type: Sequelize.UUID,
        allowNull: false,
        primaryKey: true,
        references: { model: "haul_tickets", key: "id" },
        onDelete: "CASCADE",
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
    await queryInterface.dropTable("reconciliation_item_tickets");
    await queryInterface.dropTable("reconciliation_items");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_reconciliation_items_status";');
  },
};
