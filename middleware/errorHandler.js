const multer = require("multer");

const notFound = (req, res, next) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });
};

const humanize = (columnName) => (columnName || "value").replace(/_/g, " ");

/** Translates a Multer/S3-upload error into a clean {status, message} pair, or null if it isn't one. */
const translateUploadError = (err) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return { status: 400, message: "File is too large — the limit is 15MB." };
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return { status: 400, message: `Unexpected file field "${err.field}".` };
    }
    return { status: 400, message: err.message };
  }
  return null;
};

/** Translates a raw Sequelize/Postgres error into a clean {status, message} pair, or null if it isn't one. */
const translateSequelizeError = (err) => {
  if (err.name === "SequelizeUniqueConstraintError") {
    const field = err.errors?.[0]?.path;
    const value = err.errors?.[0]?.value;
    return {
      status: 409,
      message: field
        ? `${humanize(field)} "${value}" is already in use`
        : "That record already exists",
    };
  }

  if (err.name === "SequelizeValidationError") {
    const messages = (err.errors || []).map((e) => e.message).join(", ");
    return { status: 400, message: messages || "Invalid input" };
  }

  if (err.name === "SequelizeForeignKeyConstraintError") {
    return { status: 400, message: "One of the referenced records does not exist" };
  }

  if (err.name === "SequelizeDatabaseError") {
    const original = err.original?.message || err.parent?.message || "";
    if (/invalid input value for enum/i.test(original)) {
      return { status: 400, message: "Invalid value provided for one of the fields" };
    }
    if (/invalid input syntax/i.test(original)) {
      return { status: 400, message: "One of the fields has an invalid value" };
    }
  }

  return null;
};

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  const translated = translateSequelizeError(err) || translateUploadError(err);
  const statusCode = translated?.status || err.status || (res.statusCode !== 200 ? res.statusCode : 500);
  const message = translated?.message || err.message || "Internal Server Error";

  res.status(statusCode).json({ success: false, message });
};

module.exports = { notFound, errorHandler };
