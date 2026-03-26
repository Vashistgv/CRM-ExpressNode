const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ─── Verify JWT ────────────────────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    let token;
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer ")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token)
      return res
        .status(401)
        .json({ success: false, message: "Not authenticated" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user || !user.isActive)
      return res
        .status(401)
        .json({ success: false, message: "User not found or inactive" });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError")
      return res
        .status(401)
        .json({ success: false, message: "Invalid or expired token" });
    next(err);
  }
};

// ─── RBAC: strict role check ───────────────────────────────────────
// Usage: authorize("admin", "hr")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role))
      return res.status(403).json({
        success: false,
        message: `Access denied. Requires role: ${roles.join(" | ")}`,
      });
    next();
  };
};

// ─── Self or privileged ────────────────────────────────────────────
// Employee can access own record; admin/hr can access any
const selfOrPrivileged = (privilegedRoles = ["admin", "hr", "superadmin"]) => {
  return (req, res, next) => {
    const isPrivileged = privilegedRoles.includes(req.user.role);
    const isSelf =
      req.params.userId && req.params.userId === req.user._id.toString();
    if (isPrivileged || isSelf) return next();
    return res.status(403).json({ success: false, message: "Access denied" });
  };
};

module.exports = { protect, authorize, selfOrPrivileged };
