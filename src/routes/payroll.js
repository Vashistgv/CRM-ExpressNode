const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/salaryController");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

router.post(
  "/generate",
  authorize("admin", "hr", "superadmin"),
  ctrl.generatePayroll,
);
router.get("/", authorize("admin", "hr", "superadmin"), ctrl.getPayroll);
router.patch(
  "/:id/mark-paid",
  authorize("admin", "hr", "superadmin"),
  ctrl.markPaid,
);

module.exports = router;
