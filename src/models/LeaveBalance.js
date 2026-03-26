const mongoose = require("mongoose");
const { Schema } = mongoose;

const BalanceEntrySchema = new Schema(
  {
    leaveType: {
      type: String,
      enum: ["casual", "sick", "earned", "maternity", "paternity", "unpaid"],
    },
    allocated: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    remaining: { type: Number, default: 0 },
  },
  { _id: false }
);

const LeaveBalanceSchema = new Schema(
  {
    employee: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      required: true,
    },
    year: { type: Number, required: true },
    balances: [BalanceEntrySchema],
  },
  { timestamps: true }
);

LeaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

module.exports = mongoose.model("LeaveBalance", LeaveBalanceSchema);
