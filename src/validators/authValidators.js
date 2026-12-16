const { body } = require("express-validator");

exports.registerRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 60 })
    .withMessage("Name should be 2 to 60 characters"),
  body("email").trim().isEmail().withMessage("Enter a valid email").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters")
    .matches(/\d/)
    .withMessage("Password must contain a number"),
  body("role")
    .optional()
    .isIn(["seeker", "employer"])
    .withMessage("Role must be seeker or employer"),
  body("companyName")
    .if(body("role").equals("employer"))
    .trim()
    .notEmpty()
    .withMessage("Company name is required for employers"),
];

exports.loginRules = [
  body("email").trim().isEmail().withMessage("Enter a valid email").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];
