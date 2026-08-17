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
    await queryInterface.createTable("contracts", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      contract_number: { type: Sequelize.STRING, allowNull: false },
      contractor: { type: Sequelize.STRING, allowNull: false },
      awarded_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("debris_types", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      name: { type: Sequelize.STRING, allowNull: false },
      category: {
        type: Sequelize.ENUM(
          "Vegetative",
          "Construction & Demolition",
          "Hazardous Tree",
          "Limb",
          "Stump",
        ),
        allowNull: false,
      },
      unit: {
        type: Sequelize.ENUM("cubic yard", "tree", "linear foot"),
        allowNull: false,
      },
      unit_rate: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("sites", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      name: { type: Sequelize.STRING, allowNull: false },
      type: { type: Sequelize.ENUM("WorkZone", "DumpSite"), allowNull: false },
      lat: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      lng: { type: Sequelize.DECIMAL(10, 7), allowNull: false },
      address: { type: Sequelize.STRING, allowNull: true },
      ...timestamps(Sequelize),
    });
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("sites");
    await queryInterface.dropTable("debris_types");
    await queryInterface.dropTable("contracts");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_sites_type";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_debris_types_unit";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_debris_types_category";');
  },
};
