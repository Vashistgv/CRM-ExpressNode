const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/leaveBalanceController");
const { protect, authorize, selfOrPrivileged } = require("../middleware/auth");

router.use(protect);

// HR/admin allocates balance for one employee
router.post("/", authorize("admin", "hr", "superadmin"), ctrl.create);

// HR/admin bulk-initializes for many employees (new year reset)
router.post("/bulk", authorize("admin", "hr", "superadmin"), ctrl.bulkCreate);

// Employee views own balance; HR/admin views any
router.get("/:employeeId", selfOrPrivileged(), ctrl.getByEmployee);

// HR/admin adjusts a specific leave type quota
router.put("/:employeeId", authorize("admin", "hr", "superadmin"), ctrl.update);

module.exports = router;
