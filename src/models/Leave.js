const mongoose = require("mongoose");
const { Schema } = mongoose;

const LeaveSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      required: true,
    },
    leaveType: {
      type: String,
      enum: ["casual", "sick", "earned", "maternity", "paternity", "unpaid"],
      required: true,
    },
    from: { type: Date, required: true },
    to: { type: Date, required: true },
    totalDays: { type: Number, required: true },
    isHalfDay: { type: Boolean, default: false },
    halfDayPeriod: {
      type: String,
      enum: ["morning", "afternoon"],
      default: null,
    },
    reason: { type: String, required: true, trim: true, maxlength: 500 },

    // ── Approval flow ───────────────────────────────────────────
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "cancelled"],
      default: "pending",
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      default: null,
    },
    approvedAt: { type: Date, default: null },
    rejectionReason: { type: String, trim: true, default: null },
  },
  { timestamps: true }
);

// Index for fetching employee leaves quickly
LeaveSchema.index({ employee: 1, status: 1 });
LeaveSchema.index({ from: 1, to: 1 });

module.exports = mongoose.model("Leave", LeaveSchema);
