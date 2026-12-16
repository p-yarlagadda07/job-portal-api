const router = require("express").Router();
const jobs = require("../controllers/jobController");
const applications = require("../controllers/applicationController");
const { protect, allowRoles } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createJobRules, updateJobRules } = require("../validators/jobValidators");
const { applyRules } = require("../validators/applicationValidators");

const employerOnly = [protect, allowRoles("employer")];

router.get("/", jobs.getJobs);
router.post("/", employerOnly, createJobRules, validate, jobs.createJob);

router.get("/mine", employerOnly, jobs.getMyJobs);
router.get("/mine/:id", employerOnly, jobs.getMyJob);

router.get("/:id", jobs.getJob);
router.patch("/:id", employerOnly, updateJobRules, validate, jobs.updateJob);
router.delete("/:id", employerOnly, jobs.deleteJob);

router.post("/:jobId/apply", protect, allowRoles("seeker"), applyRules, validate, applications.applyForJob);
router.get("/:jobId/applications", employerOnly, applications.getJobApplications);

module.exports = router;
