const mongoose = require("mongoose");
const { Schema } = mongoose;

const PayrollSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      required: true,
    },
    month: { type: Number, required: true },  // 1–12
    year: { type: Number, required: true },

    // ── Snapshot from Salary at time of generation ───────────────
    basicSalary: { type: Number, required: true },
    hra: { type: Number, default: 0 },
    travelAllowance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },
    grossSalary: { type: Number, required: true },

    // ── Attendance-based adjustments ─────────────────────────────
    workingDays: { type: Number, required: true },
    presentDays: { type: Number, required: true },
    leaveDays: { type: Number, default: 0 },
    lopDays: { type: Number, default: 0 },        // Loss of Pay
    lopDeduction: { type: Number, default: 0 },
    overtimePay: { type: Number, default: 0 },

    // ── Deductions ───────────────────────────────────────────────
    providentFund: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 },
    incomeTax: { type: Number, default: 0 },
    otherDeductions: { type: Number, default: 0 },
    totalDeductions: { type: Number, required: true },

    // ── Bonus / Reimbursements ────────────────────────────────────
    bonus: { type: Number, default: 0 },
    reimbursements: { type: Number, default: 0 },

    // ── Final ─────────────────────────────────────────────────────
    netSalary: { type: Number, required: true },

    status: {
      type: String,
      enum: ["draft", "processed", "paid"],
      default: "draft",
    },
    paidAt: { type: Date, default: null },
    generatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true }
);

// One payslip per employee per month/year
PayrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("Payroll", PayrollSchema);
