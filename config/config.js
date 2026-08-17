require("dotenv").config();

const base = {
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || null,
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  dialect: "postgres",
};

module.exports = {
  development: {
    ...base,
    database: process.env.DB_NAME || "debris_monitoring_dev",
  },
  test: {
    ...base,
    database: process.env.DB_NAME_TEST || "debris_monitoring_test",
  },
  production: {
    ...base,
    database: process.env.DB_NAME,
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
  },
};
