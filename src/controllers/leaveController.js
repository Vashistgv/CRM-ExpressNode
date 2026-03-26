const Leave = require("../models/Leave");
const LeaveBalance = require("../models/LeaveBalance");
const EmployeeProfile = require("../models/EmployeeProfile");
const { paginate, paginatedResponse } = require("../utils/paginate");

// GET /api/leaves
exports.getAll = async (req, res, next) => {
  try {
    const { skip, limit, sort, page } = paginate(req.query);
    const filter = {};
    const isPrivileged = ["admin", "hr", "superadmin", "manager"].includes(
      req.user.role,
    );

    if (!isPrivileged) {
      const profile = await EmployeeProfile.findOne({ user: req.user._id });
      if (!profile)
        return res
          .status(404)
          .json({ success: false, message: "Profile not found" });
      filter.employee = profile._id;
    } else {
      if (req.query.employee) filter.employee = req.query.employee;
    }

    if (req.query.status) filter.status = req.query.status;
    if (req.query.leaveType) filter.leaveType = req.query.leaveType;
    if (req.query.from) filter.from = { $gte: new Date(req.query.from) };
    if (req.query.to) filter.to = { $lte: new Date(req.query.to) };

    const [data, total] = await Promise.all([
      Leave.find(filter)
        .populate("employee", "employeeId designation")
        .populate("approvedBy", "employeeId designation")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Leave.countDocuments(filter),
    ]);

    return paginatedResponse(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// POST /api/leaves
exports.apply = async (req, res, next) => {
  try {
    const profile = await EmployeeProfile.findOne({ user: req.user._id });
    if (!profile)
      return res
        .status(404)
        .json({ success: false, message: "Employee profile not found" });

    const { leaveType, from, to, reason, isHalfDay, halfDayPeriod } = req.body;
    const fromDate = new Date(from);
    const toDate = new Date(to);

    if (fromDate > toDate)
      return res
        .status(400)
        .json({ success: false, message: "from date must be before to date" });

    const totalDays = isHalfDay
      ? 0.5
      : Math.round((toDate - fromDate) / (1000 * 60 * 60 * 24)) + 1;

    // Check balance
    const year = fromDate.getFullYear();
    const balance = await LeaveBalance.findOne({ employee: profile._id, year });
    if (balance) {
      const entry = balance.balances.find((b) => b.leaveType === leaveType);
      if (entry && entry.remaining < totalDays)
        return res.status(400).json({
          success: false,
          message: `Insufficient ${leaveType} leave balance. Available: ${entry.remaining}`,
        });
    }

    const leave = await Leave.create({
      employee: profile._id,
      leaveType,
      from: fromDate,
      to: toDate,
      totalDays,
      reason,
      isHalfDay: !!isHalfDay,
      halfDayPeriod: isHalfDay ? halfDayPeriod : null,
    });

    return res.status(201).json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/leaves/:id/approve
exports.approve = async (req, res, next) => {
  try {
    const managerProfile = await EmployeeProfile.findOne({
      user: req.user._id,
    });
    const leave = await Leave.findById(req.params.id);

    if (!leave)
      return res
        .status(404)
        .json({ success: false, message: "Leave not found" });
    if (leave.status !== "pending")
      return res
        .status(400)
        .json({ success: false, message: `Leave is already ${leave.status}` });

    leave.status = "approved";
    leave.approvedBy = managerProfile?._id || null;
    leave.approvedAt = new Date();
    await leave.save();

    // Deduct from balance
    const year = new Date(leave.from).getFullYear();
    await LeaveBalance.findOneAndUpdate(
      { employee: leave.employee, year, "balances.leaveType": leave.leaveType },
      {
        $inc: {
          "balances.$.used": leave.totalDays,
          "balances.$.remaining": -leave.totalDays,
        },
      },
    );

    return res.json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/leaves/:id/reject
exports.reject = async (req, res, next) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave)
      return res
        .status(404)
        .json({ success: false, message: "Leave not found" });
    if (leave.status !== "pending")
      return res
        .status(400)
        .json({ success: false, message: `Leave is already ${leave.status}` });

    leave.status = "rejected";
    leave.rejectionReason = req.body.reason || "No reason provided";
    await leave.save();

    return res.json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/leaves/:id/cancel
exports.cancel = async (req, res, next) => {
  try {
    const profile = await EmployeeProfile.findOne({ user: req.user._id });
    const leave = await Leave.findOne({
      _id: req.params.id,
      employee: profile?._id,
    });

    if (!leave)
      return res
        .status(404)
        .json({ success: false, message: "Leave not found" });
    if (leave.status !== "pending")
      return res
        .status(400)
        .json({
          success: false,
          message: "Only pending leaves can be cancelled",
        });

    leave.status = "cancelled";
    await leave.save();

    return res.json({ success: true, data: leave });
  } catch (err) {
    next(err);
  }
};
