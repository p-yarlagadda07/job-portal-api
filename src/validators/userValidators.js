const { body } = require("express-validator");

exports.updateProfileRules = [
  body("name").optional().trim().isLength({ min: 2, max: 60 }),
  body("phone").optional().trim().isMobilePhone("any").withMessage("Invalid phone number"),
  body("location").optional().trim().isLength({ max: 100 }),
  body("bio").optional().trim().isLength({ max: 500 }),
  body("skills").optional().isArray().withMessage("Skills should be an array"),
  body("skills.*").optional().isString().trim().notEmpty(),

  body("experience").optional().isArray(),
  body("experience.*.title").notEmpty().withMessage("Experience title is required"),
  body("experience.*.company").notEmpty().withMessage("Experience company is required"),
  body("experience.*.from").isISO8601().withMessage("Experience 'from' must be a date"),
  body("experience.*.to").optional({ values: "null" }).isISO8601(),

  body("education").optional().isArray(),
  body("education.*.institution").notEmpty().withMessage("Institution is required"),
  body("education.*.degree").notEmpty().withMessage("Degree is required"),
  body("education.*.startYear").optional().isInt({ min: 1950, max: 2100 }),
  body("education.*.endYear").optional().isInt({ min: 1950, max: 2100 }),

  body("companyName").optional().trim().notEmpty(),
  body("companyWebsite").optional().trim().isURL().withMessage("Invalid website url"),
];

exports.statusRules = [
  body("status").isIn(["active", "suspended"]).withMessage("Status must be active or suspended"),
];
