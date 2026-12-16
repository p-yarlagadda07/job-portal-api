const router = require("express").Router();
const { getProfile, updateProfile } = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { updateProfileRules } = require("../validators/userValidators");

router.use(protect);

router.route("/me").get(getProfile).patch(updateProfileRules, validate, updateProfile);

module.exports = router;
