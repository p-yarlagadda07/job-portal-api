const router = require("express").Router();
const admin = require("../controllers/adminController");
const { protect, allowRoles } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { statusRules } = require("../validators/userValidators");

router.use(protect, allowRoles("admin"));

router.get("/stats", admin.getStats);

router.get("/users", admin.getUsers);
router.get("/users/:id", admin.getUser);
router.patch("/users/:id/status", statusRules, validate, admin.updateUserStatus);
router.delete("/users/:id", admin.deleteUser);

router.get("/jobs", admin.getAllJobs);
router.get("/jobs/:id", admin.getJobById);
router.delete("/jobs/:id", admin.removeJob);

module.exports = router;
