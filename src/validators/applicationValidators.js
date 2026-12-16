const { body } = require("express-validator");
const { STATUSES } = require("../models/Application");

exports.applyRules = [
  body("coverLetter").optional().trim().isLength({ max: 2000 }),
  body("resumeLink").optional().trim().isURL().withMessage("Resume link must be a valid url"),
];

exports.statusRules = [
  body("status")
    .isIn(STATUSES.filter((s) => s !== "applied"))
    .withMessage("Status must be reviewing, shortlisted, rejected or hired"),
  body("note").optional().trim().isLength({ max: 300 }),
];
