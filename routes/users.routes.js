const express = require("express");
const { list, create, update } = require("../controllers/users.controller");
const { requireAuth } = require("../middleware/auth");
const { requirePermission } = require("../middleware/permission");

const router = express.Router();

router.use(requireAuth);
router.get("/", list);
router.post("/", requirePermission("setup:edit"), create);
// A user may update their own record (e.g. saving their signature) without setup:edit.
router.patch("/:id", (req, res, next) => {
  if (req.user.id === req.params.id) return next();
  return requirePermission("setup:edit")(req, res, next);
}, update);

module.exports = router;
