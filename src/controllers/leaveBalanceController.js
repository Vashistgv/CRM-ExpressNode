const LeaveBalance = require("../models/LeaveBalance");

const DEFAULT_BALANCES = [
  { leaveType: "casual", allocated: 12, used: 0, remaining: 12 },
  { leaveType: "sick", allocated: 8, used: 0, remaining: 8 },
  { leaveType: "earned", allocated: 15, used: 0, remaining: 15 },
  { leaveType: "maternity", allocated: 90, used: 0, remaining: 90 },
  { leaveType: "paternity", allocated: 5, used: 0, remaining: 5 },
  { leaveType: "unpaid", allocated: 0, used: 0, remaining: 0 },
];

// POST /api/leave-balance
// HR allocates leave balance for an employee for a given year
exports.create = async (req, res, next) => {
  try {
    const { employee, year, balances } = req.body;

    const existing = await LeaveBalance.findOne({ employee, year });
    if (existing)
      return res.status(400).json({
        success: false,
        message: `Leave balance for ${year} already exists. Use PUT to update.`,
      });

    const record = await LeaveBalance.create({
      employee,
      year: year || new Date().getFullYear(),
      balances: balances || DEFAULT_BALANCES,
    });

    return res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

// POST /api/leave-balance/bulk
// Initialize leave balance for multiple employees at once (e.g. new year reset)
exports.bulkCreate = async (req, res, next) => {
  try {
    const { employeeIds, year, balances } = req.body;
    if (!Array.isArray(employeeIds) || employeeIds.length === 0)
      return res
        .status(400)
        .json({ success: false, message: "employeeIds array is required" });

    const targetYear = year || new Date().getFullYear();
    const results = { created: [], skipped: [] };

    for (const employee of employeeIds) {
      const existing = await LeaveBalance.findOne({
        employee,
        year: targetYear,
      });
      if (existing) {
        results.skipped.push(employee);
        continue;
      }
      await LeaveBalance.create({
        employee,
        year: targetYear,
        balances: balances || DEFAULT_BALANCES,
      });
      results.created.push(employee);
    }

    return res.status(201).json({ success: true, data: results });
  } catch (err) {
    next(err);
  }
};

// GET /api/leave-balance/:employeeId
// Get balance for current year (or ?year=2024)
exports.getByEmployee = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const record = await LeaveBalance.findOne({
      employee: req.params.employeeId,
      year,
    }).populate("employee", "employeeId designation");

    if (!record)
      return res.status(404).json({
        success: false,
        message: `No leave balance found for year ${year}`,
      });

    return res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

// PUT /api/leave-balance/:employeeId
// Update a specific leave type quota (e.g. add more casual leaves)
exports.update = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const { leaveType, allocated } = req.body;

    if (!leaveType || allocated === undefined)
      return res
        .status(400)
        .json({
          success: false,
          message: "leaveType and allocated are required",
        });

    const record = await LeaveBalance.findOne({
      employee: req.params.employeeId,
      year,
    });

    if (!record)
      return res
        .status(404)
        .json({ success: false, message: "Leave balance not found" });

    const entry = record.balances.find((b) => b.leaveType === leaveType);
    if (!entry)
      return res
        .status(404)
        .json({
          success: false,
          message: `Leave type '${leaveType}' not found`,
        });

    // Adjust remaining by the difference in allocation
    const diff = allocated - entry.allocated;
    entry.allocated = allocated;
    entry.remaining = Math.max(0, entry.remaining + diff);

    await record.save();
    return res.json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};
