const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { sendToken, clearToken } = require("../utils/token");

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, companyName } = req.body;

  const exists = await User.findOne({ email });
  if (exists) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || "seeker",
    companyName: role === "employer" ? companyName : undefined,
  });

  sendToken(res, user, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError("Invalid email or password", 401);
  }

  if (user.status === "suspended") {
    throw new AppError("Your account has been suspended", 403);
  }

  sendToken(res, user);
});

exports.logout = (req, res) => {
  clearToken(res);
  res.json({ success: true, message: "Logged out" });
};

exports.me = (req, res) => {
  res.json({ success: true, user: req.user });
};
