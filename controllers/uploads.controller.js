"use strict";

const asyncHandler = require("../helpers/asyncHandler");
const { ApiError } = require("../helpers/errors");

const uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file was uploaded — attach a file under the "file" field.');
  }
  res.status(201).json({ success: true, url: req.file.location, key: req.file.key });
});

module.exports = { uploadPhoto };
