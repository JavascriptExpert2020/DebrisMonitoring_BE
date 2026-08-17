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
    await queryInterface.createTable("trucks", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      project_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "projects", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      contract_id: {
        type: Sequelize.UUID,
        allowNull: true,
        references: { model: "contracts", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      barcode: { type: Sequelize.STRING, allowNull: false, unique: true },
      contractor: { type: Sequelize.STRING, allowNull: false },
      truck_type: {
        type: Sequelize.ENUM(
          "Dump Truck",
          "Trailer — Dump",
          "Trailer — Flatbed",
          "Roll-Off",
          "Knuckleboom",
          "Other",
        ),
        allowNull: false,
      },
      bed_length_ft: { type: Sequelize.DECIMAL(8, 2), allowNull: false },
      bed_width_ft: { type: Sequelize.DECIMAL(8, 2), allowNull: false },
      bed_depth_ft: { type: Sequelize.DECIMAL(8, 2), allowNull: false },
      is_irregular_bed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      bed_shape_notes: { type: Sequelize.TEXT, allowNull: true },
      certified_capacity_cyd: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      lat: { type: Sequelize.DECIMAL(10, 7), allowNull: true },
      lng: { type: Sequelize.DECIMAL(10, 7), allowNull: true },
      address: { type: Sequelize.STRING, allowNull: true },
      signature: { type: Sequelize.TEXT, allowNull: false },
      certified_by_user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "RESTRICT",
        onUpdate: "CASCADE",
      },
      certified_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("truck_reductions", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      truck_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: "trucks", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      reason: { type: Sequelize.STRING, allowNull: false },
      percent: { type: Sequelize.DECIMAL(5, 2), allowNull: false },
      ...timestamps(Sequelize),
    });

    await queryInterface.createTable("photos", {
      id: { type: Sequelize.UUID, defaultValue: Sequelize.UUIDV4, primaryKey: true },
      owner_type: { type: Sequelize.STRING, allowNull: false },
      owner_id: { type: Sequelize.UUID, allowNull: false },
      url: { type: Sequelize.TEXT, allowNull: false },
      caption: { type: Sequelize.STRING, allowNull: true },
      taken_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      ...timestamps(Sequelize),
    });
    await queryInterface.addIndex("photos", ["owner_type", "owner_id"]);
  },

  down: async (queryInterface) => {
    await queryInterface.dropTable("photos");
    await queryInterface.dropTable("truck_reductions");
    await queryInterface.dropTable("trucks");
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_trucks_truck_type";');
  },
};
