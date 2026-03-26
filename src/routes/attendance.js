const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/attendanceController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router.post("/clock-in", ctrl.clockIn);
router.post("/clock-out", ctrl.clockOut);
router.get("/", ctrl.getAll);
router.get(
  "/summary/:employeeId",
  authorize("admin", "hr", "superadmin", "manager"),
  ctrl.summary,
);

module.exports = router;
