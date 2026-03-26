const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/leaveController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router.get("/", ctrl.getAll);
router.post("/", ctrl.apply);

router.patch(
  "/:id/approve",
  authorize("admin", "hr", "superadmin", "manager"),
  ctrl.approve,
);
router.patch(
  "/:id/reject",
  authorize("admin", "hr", "superadmin", "manager"),
  ctrl.reject,
);
router.patch("/:id/cancel", ctrl.cancel);

module.exports = router;
