const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies && req.cookies.token;

  if (!token) {
    throw new AppError("Not logged in", 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError("User for this token no longer exists", 401);
  }
  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  req.user = user;
  next();
});

const allowRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return next(new AppError("You don't have permission to do this", 403));
  }
  next();
};

module.exports = { protect, allowRoles };
