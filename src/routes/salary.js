const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/salaryController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

// Salary structure
router.get(
  "/:employeeId",
  authorize("admin", "hr", "superadmin"),
  ctrl.getSalary,
);
router.post("/", authorize("admin", "hr", "superadmin"), ctrl.createSalary);
router.put(
  "/:employeeId",
  authorize("admin", "hr", "superadmin"),
  ctrl.updateSalary,
);

module.exports = router;
