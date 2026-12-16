const { body } = require("express-validator");

const TYPES = ["full-time", "part-time", "internship", "contract", "remote"];

exports.createJobRules = [
  body("title").trim().notEmpty().withMessage("Title is required").isLength({ max: 100 }),
  body("companyName").optional().trim().notEmpty(),
  body("description")
    .trim()
    .isLength({ min: 20 })
    .withMessage("Description should be at least 20 characters"),
  body("location").trim().notEmpty().withMessage("Location is required"),
  body("employmentType").isIn(TYPES).withMessage(`Employment type must be one of: ${TYPES.join(", ")}`),
  body("salary.min").optional().isFloat({ min: 0 }).toFloat(),
  body("salary.max").optional().isFloat({ min: 0 }).toFloat(),
  body("salary.currency").optional().isLength({ min: 3, max: 3 }),
  body("skillsRequired").optional().isArray(),
  body("skillsRequired.*").optional().isString().trim().notEmpty(),
  body("experience.min").optional().isInt({ min: 0 }).toInt(),
  body("experience.max").optional().isInt({ min: 0 }).toInt(),
  body("deadline")
    .isISO8601()
    .withMessage("Deadline must be a valid date")
    .custom((value) => new Date(value) > new Date())
    .withMessage("Deadline must be in the future"),
  body("status").optional().isIn(["open", "closed"]),
];

exports.updateJobRules = [
  body("title").optional().trim().notEmpty().isLength({ max: 100 }),
  body("companyName").optional().trim().notEmpty(),
  body("description").optional().trim().isLength({ min: 20 }),
  body("location").optional().trim().notEmpty(),
  body("employmentType").optional().isIn(TYPES),
  body("salary.min").optional().isFloat({ min: 0 }).toFloat(),
  body("salary.max").optional().isFloat({ min: 0 }).toFloat(),
  body("skillsRequired").optional().isArray(),
  body("experience.min").optional().isInt({ min: 0 }).toInt(),
  body("experience.max").optional().isInt({ min: 0 }).toInt(),
  body("deadline")
    .optional()
    .isISO8601()
    .custom((value) => new Date(value) > new Date())
    .withMessage("Deadline must be in the future"),
  body("status").optional().isIn(["open", "closed"]),
  body("postedBy").not().exists().withMessage("postedBy cannot be changed"),
];
