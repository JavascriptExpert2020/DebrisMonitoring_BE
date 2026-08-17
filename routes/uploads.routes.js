const express = require("express");
const { upload } = require("../middleware/upload");
const { uploadPhoto } = require("../controllers/uploads.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post("/photo", requireAuth, upload.single("file"), uploadPhoto);

module.exports = router;
