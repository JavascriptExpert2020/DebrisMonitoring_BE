"use strict";

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Throws a clean 400 if value isn't one of the model's allowed enum values. */
const validateEnum = (value, allowed, fieldName) => {
  if (value === undefined || value === null) return;
  if (!allowed.includes(value)) {
    throw new ApiError(
      400,
      `Invalid ${fieldName} "${value}" — must be one of: ${allowed.join(", ")}`,
    );
  }
};

/** Throws a clean 400 listing every missing required field at once. */
const requireFields = (body, fields) => {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || body[f] === "");
  if (missing.length) {
    throw new ApiError(400, `Missing required field(s): ${missing.join(", ")}`);
  }
};

module.exports = { ApiError, validateEnum, requireFields };
