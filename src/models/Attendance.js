const mongoose = require("mongoose");
const { Schema } = mongoose;

const AttendanceSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      required: true,
    },
    date: { type: Date, required: true },

    // ── Clock times ─────────────────────────────────────────────
    clockIn: { type: Date, default: null },
    clockOut: { type: Date, default: null },
    workedHours: { type: Number, default: 0 }, // computed on clockOut

    // ── Status ──────────────────────────────────────────────────
    status: {
      type: String,
      enum: ["present", "absent", "half-day", "on-leave", "holiday", "weekend"],
      default: "absent",
    },
    isWFH: { type: Boolean, default: false },
    isLate: { type: Boolean, default: false },
    lateByMinutes: { type: Number, default: 0 },
    isEarlyExit: { type: Boolean, default: false },

    // ── Overtime ─────────────────────────────────────────────────
    overtimeHours: { type: Number, default: 0 },

    remarks: { type: String, trim: true, default: null },
  },
  { timestamps: true },
);

// Compound index: one record per employee per day
AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
AttendanceSchema.index({ date: 1, status: 1 });

// Auto-compute workedHours when clockOut is set
// Mongoose 8: sync pre-hooks should not use async — use plain function with no next()
AttendanceSchema.pre("save", function () {
  if (this.clockIn && this.clockOut) {
    const ms = this.clockOut - this.clockIn;
    this.workedHours = parseFloat((ms / (1000 * 60 * 60)).toFixed(2));
  }
});

module.exports = mongoose.model("Attendance", AttendanceSchema);
