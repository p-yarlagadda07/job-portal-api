const asyncHandler = require("../utils/asyncHandler");

const COMMON_FIELDS = ["name", "phone", "location", "bio"];
const SEEKER_FIELDS = ["skills", "experience", "education"];
const EMPLOYER_FIELDS = ["companyName", "companyWebsite"];

exports.getProfile = (req, res) => {
  res.json({ success: true, user: req.user });
};

exports.updateProfile = asyncHandler(async (req, res) => {
  let allowed = [...COMMON_FIELDS];
  if (req.user.role === "seeker") allowed = allowed.concat(SEEKER_FIELDS);
  if (req.user.role === "employer") allowed = allowed.concat(EMPLOYER_FIELDS);

  const user = req.user;
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
    }
  });

  if (Array.isArray(user.skills)) {
    user.skills = [...new Set(user.skills.map((s) => s.toLowerCase().trim()))];
  }

  await user.save();
  res.json({ success: true, user });
});
