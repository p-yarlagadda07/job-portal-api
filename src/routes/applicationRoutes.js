const router = require("express").Router();
const {
  getMyApplications,
  getApplication,
  getApplicationStatus,
  updateStatus,
} = require("../controllers/applicationController");
const { protect, allowRoles } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { statusRules } = require("../validators/applicationValidators");

router.use(protect);

router.get("/mine", allowRoles("seeker"), getMyApplications);
router.get("/:id/status", allowRoles("seeker"), getApplicationStatus);
router.patch("/:id/status", allowRoles("employer"), statusRules, validate, updateStatus);
router.get("/:id", allowRoles("seeker", "employer"), getApplication);

module.exports = router;
