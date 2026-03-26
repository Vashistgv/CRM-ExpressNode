require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});
const express = require("express");
const connectDB = require("./middleware/db");
const errorHandler = require("./middleware/errorHandler");

// ── Routes ─────────────────────────────────────────────────────────
const authRoutes = require("./routes/auth");
const employeeRoutes = require("./routes/employee");
const leaveRoutes = require("./routes/leave");
const leaveBalanceRoutes = require("./routes/leaveBalance");
const attendanceRoutes = require("./routes/attendance");
const salaryRoutes = require("./routes/salary");
const payrollRoutes = require("./routes/payroll");

const app = express();

// ── Connect DB ─────────────────────────────────────────────────────
connectDB();

// ── Middleware ─────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── API Routes ─────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/leaves", leaveRoutes);
app.use("/api/leaveBalance", leaveBalanceRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/salary", salaryRoutes);
app.use("/api/payroll", payrollRoutes);

// ── Health check ───────────────────────────────────────────────────
app.get("/api/health", (req, res) =>
  res.json({ success: true, message: "CRM API running" }),
);

// ── 404 handler ────────────────────────────────────────────────────
app.use((req, res) =>
  res
    .status(404)
    .json({ success: false, message: `Route ${req.originalUrl} not found` }),
);

// ── Global error handler ───────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
