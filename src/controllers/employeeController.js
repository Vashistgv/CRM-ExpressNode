const EmployeeProfile = require("../models/EmployeeProfile");
const User = require("../models/User");
const { paginate, paginatedResponse } = require("../utils/paginate");

// GET /api/employees
exports.getAll = async (req, res, next) => {
  try {
    const { skip, limit, sort, page } = paginate(req.query);

    const filter = {};
    if (req.query.department)
      filter.department = new RegExp(req.query.department, "i");
    if (req.query.status) filter.status = req.query.status;
    if (req.query.designation)
      filter.designation = new RegExp(req.query.designation, "i");
    if (req.query.employmentType)
      filter.employmentType = req.query.employmentType;

    const [data, total] = await Promise.all([
      EmployeeProfile.find(filter)
        .populate("user", "name email role")
        .populate("reportingManager", "employeeId designation")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      EmployeeProfile.countDocuments(filter),
    ]);

    return paginatedResponse(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// GET /api/employees/me
exports.getMe = async (req, res, next) => {
  try {
    const employee = await EmployeeProfile.findOne({ user: req.user._id })
      .populate("user", "name email role")
      .populate("reportingManager", "employeeId designation");

    if (!employee)
      return res
        .status(404)
        .json({ success: false, message: "Profile not found" });

    return res.json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
};

// GET /api/employees/:id
exports.getOne = async (req, res, next) => {
  try {
    const employee = await EmployeeProfile.findById(req.params.id)
      .populate("user", "name email role isActive")
      .populate("reportingManager", "employeeId designation user");

    if (!employee)
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });

    return res.json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
};

// POST /api/employees
exports.create = async (req, res, next) => {
  try {
    const { userId, employeeId, department, designation, joinDate, ...rest } =
      req.body;

    const user = await User.findById(userId);
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const exists = await EmployeeProfile.findOne({ user: userId });
    if (exists)
      return res
        .status(400)
        .json({
          success: false,
          message: "Profile already exists for this user",
        });

    const employee = await EmployeeProfile.create({
      user: userId,
      employeeId,
      department,
      designation,
      joinDate,
      ...rest,
    });

    return res.status(201).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
};

// PUT /api/employees/:id
exports.update = async (req, res, next) => {
  try {
    const { user: _u, employeeId: _e, ...updates } = req.body;

    const employee = await EmployeeProfile.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    ).populate("user", "name email role");

    if (!employee)
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });

    return res.json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/employees/:id  — soft delete
exports.remove = async (req, res, next) => {
  try {
    const employee = await EmployeeProfile.findByIdAndUpdate(
      req.params.id,
      { status: "terminated", exitDate: new Date() },
      { new: true },
    );
    if (!employee)
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });

    return res.json({
      success: true,
      message: "Employee marked as terminated",
    });
  } catch (err) {
    next(err);
  }
};
