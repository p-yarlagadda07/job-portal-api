const jwt = require("jsonwebtoken");

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: (Number(process.env.COOKIE_MAX_AGE_DAYS) || 1) * 24 * 60 * 60 * 1000,
});

const sendToken = (res, user, statusCode = 200) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });

  res.cookie("token", token, cookieOptions());
  res.status(statusCode).json({ success: true, user });
};

const clearToken = (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
};

module.exports = { sendToken, clearToken };
