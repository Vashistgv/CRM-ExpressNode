const Attendance = require("../models/Attendance");
const EmployeeProfile = require("../models/EmployeeProfile");
const { paginate, paginatedResponse } = require("../utils/paginate");

const todayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// POST /api/attendance/clock-in
exports.clockIn = async (req, res, next) => {
  try {
    const profile = await EmployeeProfile.findOne({ user: req.user._id });
    if (!profile)
      return res
        .status(404)
        .json({ success: false, message: "Employee profile not found" });

    const { start, end } = todayRange();
    const existing = await Attendance.findOne({
      employee: profile._id,
      date: { $gte: start, $lte: end },
    });

    if (existing && existing.clockIn)
      return res
        .status(400)
        .json({ success: false, message: "Already clocked in today" });

    const OFFICE_START = 9;
    const now = new Date();
    const lateByMinutes = Math.max(
      0,
      (now.getHours() - OFFICE_START) * 60 + now.getMinutes(),
    );

    const record = existing
      ? await Attendance.findByIdAndUpdate(
          existing._id,
          {
            clockIn: now,
            status: "present",
            isWFH: req.body.isWFH || false,
            isLate: lateByMinutes > 15,
            lateByMinutes,
          },
          { new: true },
        )
      : await Attendance.create({
          employee: profile._id,
          date: start,
          clockIn: now,
          status: "present",
          isWFH: req.body.isWFH || false,
          isLate: lateByMinutes > 15,
          lateByMinutes,
        });

    return res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

// POST /api/attendance/clock-out
exports.clockOut = async (req, res, next) => {
  try {
    const profile = await EmployeeProfile.findOne({ user: req.user._id });
    if (!profile)
      return res
        .status(404)
        .json({ success: false, message: "Employee profile not found" });

    const { start, end } = todayRange();
    const record = await Attendance.findOne({
      employee: profile._id,
      date: { $gte: start, $lte: end },
    });

    if (!record || !record.clockIn)
      return res
        .status(400)
        .json({ success: false, message: "No clock-in found for today" });
    if (record.clockOut)
      return res
        .status(400)
        .json({ success: false, message: "Already clocked out today" });

    record.clockOut = new Date();
    await record.save(); // triggers workedHours pre-save hook

    const STANDARD_HOURS = 8;
    record.isEarlyExit = record.workedHours < STANDARD_HOURS - 0.5;
    record.overtimeHours = Math.max(
      0,
      parseFloat((record.workedHours - STANDARD_HOURS).toFixed(2)),
    );
    await record.save();

    return res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance
exports.getAll = async (req, res, next) => {
  try {
    const { skip, limit, sort, page } = paginate(req.query);
    const filter = {};
    const isPrivileged = ["admin", "hr", "superadmin"].includes(req.user.role);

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
    if (req.query.from)
      filter.date = { ...filter.date, $gte: new Date(req.query.from) };
    if (req.query.to)
      filter.date = { ...filter.date, $lte: new Date(req.query.to) };
    if (req.query.isWFH !== undefined)
      filter.isWFH = req.query.isWFH === "true";

    const [data, total] = await Promise.all([
      Attendance.find(filter)
        .populate("employee", "employeeId designation")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Attendance.countDocuments(filter),
    ]);

    return paginatedResponse(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// GET /api/attendance/summary/:employeeId
exports.summary = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const m = parseInt(month) || new Date().getMonth() + 1;
    const y = parseInt(year) || new Date().getFullYear();

    const from = new Date(y, m - 1, 1);
    const to = new Date(y, m, 0, 23, 59, 59);

    const records = await Attendance.find({
      employee: req.params.employeeId,
      date: { $gte: from, $lte: to },
    });

    const summary = {
      total: records.length,
      present: records.filter((r) => r.status === "present").length,
      absent: records.filter((r) => r.status === "absent").length,
      onLeave: records.filter((r) => r.status === "on-leave").length,
      wfh: records.filter((r) => r.isWFH).length,
      late: records.filter((r) => r.isLate).length,
      totalWorkedHours: records
        .reduce((s, r) => s + (r.workedHours || 0), 0)
        .toFixed(2),
      totalOvertimeHours: records
        .reduce((s, r) => s + (r.overtimeHours || 0), 0)
        .toFixed(2),
    };

    return res.json({ success: true, month: m, year: y, summary });
  } catch (err) {
    next(err);
  }
};
