const mongoose = require("mongoose");
const { Schema } = mongoose;

// Salary structure (template per employee)
const SalarySchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      required: true,
      unique: true,
    },
    effectiveFrom: { type: Date, required: true },

    // ── Earnings ────────────────────────────────────────────────
    basicSalary: { type: Number, required: true },
    hra: { type: Number, default: 0 }, // House Rent Allowance
    travelAllowance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },

    // ── Deductions ───────────────────────────────────────────────
    providentFund: { type: Number, default: 0 }, // PF (employee share)
    professionalTax: { type: Number, default: 0 },
    incomeTax: { type: Number, default: 0 }, // TDS

    // ── Computed (stored for quick lookup) ───────────────────────
    grossSalary: { type: Number }, // sum of earnings
    totalDeductions: { type: Number },
    netSalary: { type: Number }, // gross - deductions

    currency: { type: String, default: "INR" },
    paymentMode: {
      type: String,
      enum: ["bank-transfer", "cash", "cheque"],
      default: "bank-transfer",
    },
  },
  { timestamps: true },
);

// Auto-compute gross, deductions, net — Mongoose 8: no next() in async pre-hooks
SalarySchema.pre("save", function () {
  this.grossSalary =
    this.basicSalary +
    this.hra +
    this.travelAllowance +
    this.medicalAllowance +
    this.specialAllowance;

  this.totalDeductions =
    this.providentFund + this.professionalTax + this.incomeTax;

  this.netSalary = this.grossSalary - this.totalDeductions;
});

module.exports = mongoose.model("Salary", SalarySchema);
