const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/employeeController");
const { protect, authorize, selfOrPrivileged } = require("../middleware/auth");

// All routes require auth
router.use(protect);

// Own profile
router.get("/me", ctrl.getMe);

// HR / Admin full access
router.get("/", authorize("admin", "hr", "superadmin", "manager"), ctrl.getAll);
router.post("/", authorize("admin", "hr", "superadmin"), ctrl.create);

router
  .route("/:id")
  .get(selfOrPrivileged(), ctrl.getOne)
  .put(authorize("admin", "hr", "superadmin"), ctrl.update)
  .delete(authorize("admin", "superadmin"), ctrl.remove);

module.exports = router;
