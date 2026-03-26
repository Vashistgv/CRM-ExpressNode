const Salary = require("../models/Salary");
const Payroll = require("../models/Payroll");
const Attendance = require("../models/Attendance");
const { paginate, paginatedResponse } = require("../utils/paginate");

// GET /api/salary/:employeeId
exports.getSalary = async (req, res, next) => {
  try {
    const salary = await Salary.findOne({
      employee: req.params.employeeId,
    }).populate("employee", "employeeId designation");
    if (!salary)
      return res
        .status(404)
        .json({ success: false, message: "Salary record not found" });
    return res.json({ success: true, data: salary });
  } catch (err) {
    next(err);
  }
};

// POST /api/salary
exports.createSalary = async (req, res, next) => {
  try {
    const existing = await Salary.findOne({ employee: req.body.employee });
    if (existing)
      return res
        .status(400)
        .json({
          success: false,
          message: "Salary already exists. Use PUT to update.",
        });

    const salary = await Salary.create(req.body);
    return res.status(201).json({ success: true, data: salary });
  } catch (err) {
    next(err);
  }
};

// PUT /api/salary/:employeeId
exports.updateSalary = async (req, res, next) => {
  try {
    const salary = await Salary.findOneAndUpdate(
      { employee: req.params.employeeId },
      req.body,
      { new: true, runValidators: true },
    );
    if (!salary)
      return res
        .status(404)
        .json({ success: false, message: "Salary record not found" });
    return res.json({ success: true, data: salary });
  } catch (err) {
    next(err);
  }
};

// POST /api/payroll/generate
exports.generatePayroll = async (req, res, next) => {
  try {
    const { employee, month, year } = req.body;

    const existing = await Payroll.findOne({ employee, month, year });
    if (existing)
      return res
        .status(400)
        .json({
          success: false,
          message: "Payroll already generated for this period",
        });

    const salary = await Salary.findOne({ employee });
    if (!salary)
      return res
        .status(404)
        .json({ success: false, message: "No salary structure found" });

    const from = new Date(year, month - 1, 1);
    const to = new Date(year, month, 0, 23, 59, 59);

    const attendance = await Attendance.find({
      employee,
      date: { $gte: from, $lte: to },
    });

    const workingDays =
      attendance.filter((a) => !["holiday", "weekend"].includes(a.status))
        .length || 26;

    const presentDays = attendance.filter((a) => a.status === "present").length;
    const leaveDays = attendance.filter((a) => a.status === "on-leave").length;
    const lopDays = Math.max(0, workingDays - presentDays - leaveDays);

    const perDaySalary = salary.grossSalary / workingDays;
    const lopDeduction = parseFloat((lopDays * perDaySalary).toFixed(2));
    const overtimePay = parseFloat(
      (
        attendance.reduce((s, a) => s + (a.overtimeHours || 0), 0) *
        (perDaySalary / 8)
      ).toFixed(2),
    );

    const totalDeductions =
      salary.providentFund +
      salary.professionalTax +
      salary.incomeTax +
      lopDeduction;

    const netSalary = parseFloat(
      (salary.grossSalary - totalDeductions + overtimePay).toFixed(2),
    );

    const payroll = await Payroll.create({
      employee,
      month,
      year,
      basicSalary: salary.basicSalary,
      hra: salary.hra,
      travelAllowance: salary.travelAllowance,
      medicalAllowance: salary.medicalAllowance,
      specialAllowance: salary.specialAllowance,
      grossSalary: salary.grossSalary,
      workingDays,
      presentDays,
      leaveDays,
      lopDays,
      lopDeduction,
      overtimePay,
      providentFund: salary.providentFund,
      professionalTax: salary.professionalTax,
      incomeTax: salary.incomeTax,
      totalDeductions,
      netSalary,
      status: "processed",
      generatedBy: req.user._id,
    });

    return res.status(201).json({ success: true, data: payroll });
  } catch (err) {
    next(err);
  }
};

// GET /api/payroll
exports.getPayroll = async (req, res, next) => {
  try {
    const { skip, limit, sort, page } = paginate(req.query);
    const filter = {};

    if (req.query.employee) filter.employee = req.query.employee;
    if (req.query.month) filter.month = parseInt(req.query.month);
    if (req.query.year) filter.year = parseInt(req.query.year);
    if (req.query.status) filter.status = req.query.status;

    const [data, total] = await Promise.all([
      Payroll.find(filter)
        .populate("employee", "employeeId designation")
        .populate("generatedBy", "name email")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Payroll.countDocuments(filter),
    ]);

    return paginatedResponse(res, data, total, page, limit);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/payroll/:id/mark-paid
exports.markPaid = async (req, res, next) => {
  try {
    const payroll = await Payroll.findByIdAndUpdate(
      req.params.id,
      { status: "paid", paidAt: new Date() },
      { new: true },
    );
    if (!payroll)
      return res
        .status(404)
        .json({ success: false, message: "Payroll record not found" });
    return res.json({ success: true, data: payroll });
  } catch (err) {
    next(err);
  }
};
