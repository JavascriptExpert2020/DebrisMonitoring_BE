"use strict";

const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const { randomUUID } = require("crypto");
const { s3Client, bucket } = require("../helpers/s3");
const { ApiError } = require("../helpers/errors");

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB — generous for a phone camera photo

/** Streams the upload straight to S3 — never touches local disk. Collision-safe key: uuid, not the original filename. */
const upload = multer({
  storage: multerS3({
    s3: s3Client,
    bucket,
    acl: "public-read",
    cacheControl: "max-age=31536000, immutable",
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const ext = path.extname(file.originalname || "") || "";
      const datePrefix = new Date().toISOString().slice(0, 10);
      cb(null, `photos/${datePrefix}/${randomUUID()}${ext}`);
    },
  }),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new ApiError(400, `Unsupported file type "${file.mimetype}" — only images are allowed.`));
    }
    cb(null, true);
  },
});

module.exports = { upload, MAX_FILE_SIZE_BYTES };
