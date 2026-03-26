const mongoose = require("mongoose");
const { Schema } = mongoose;

const AddressSchema = new Schema(
  {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: "India" },
  },
  { _id: false },
);

const EmergencyContactSchema = new Schema(
  {
    name: { type: String, required: true },
    relationship: String,
    phone: String,
    email: { type: String, lowercase: true },
  },
  { _id: false },
);

const BankDetailsSchema = new Schema(
  {
    bankName: String,
    accountNumber: String,
    ifscCode: { type: String, uppercase: true },
    accountHolderName: String,
    accountType: {
      type: String,
      enum: ["savings", "current"],
      default: "savings",
    },
  },
  { _id: false },
);

const EmployeeProfileSchema = new Schema(
  {
    // ── Auth link ──────────────────────────────────────────────
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    // ── Org references ──────────────────────────────────────────
    department: { type: String, required: true, trim: true },
    designation: { type: String, required: true, trim: true },
    reportingManager: {
      type: Schema.Types.ObjectId,
      ref: "EmployeeProfile",
      default: null,
    },

    // ── Identity ────────────────────────────────────────────────
    employeeId: { type: String, required: true, unique: true, uppercase: true },
    gender: { type: String, enum: ["male", "female", "other"] },
    dateOfBirth: { type: Date },
    phone: { type: String, trim: true },
    avatar: { type: String, default: null }, // URL / S3 key

    // ── Address ─────────────────────────────────────────────────
    presentAddress: AddressSchema,
    permanentAddress: AddressSchema,

    // ── Employment ──────────────────────────────────────────────
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "contract", "intern"],
      default: "full-time",
    },
    joinDate: { type: Date, required: true },
    probationEndDate: { type: Date, default: null },
    exitDate: { type: Date, default: null },
    status: {
      type: String,
      enum: ["active", "on-leave", "resigned", "terminated"],
      default: "active",
    },

    // ── Finance ─────────────────────────────────────────────────
    bankDetails: BankDetailsSchema,
    panNumber: { type: String, uppercase: true, trim: true },
    pfNumber: { type: String, trim: true },

    // ── Emergency ───────────────────────────────────────────────
    emergencyContacts: [EmergencyContactSchema],

    // ── Meta ─────────────────────────────────────────────────────
    notes: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

// Virtual: full years of service
EmployeeProfileSchema.virtual("yearsOfService").get(function () {
  const end = this.exitDate || new Date();
  const diff = end - this.joinDate;
  return parseFloat((diff / (1000 * 60 * 60 * 24 * 365)).toFixed(1));
});

// Index for common filters
EmployeeProfileSchema.index({ department: 1, status: 1 });
// EmployeeProfileSchema.index({ employeeId: 1 });
// EmployeeProfileSchema.index({ user: 1 });

module.exports = mongoose.model("EmployeeProfile", EmployeeProfileSchema);
