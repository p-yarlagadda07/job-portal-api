const User = require("../models/User");
const Job = require("../models/Job");
const Application = require("../models/Application");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.getUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;

  const users = await User.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, user });
});

exports.updateUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError("You can't change your own status", 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "admin") throw new AppError("Admin accounts can't be suspended", 400);

  user.status = req.body.status;
  await user.save();

  res.json({ success: true, user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new AppError("You can't delete your own account", 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "admin") throw new AppError("Admin accounts can't be deleted", 400);

  if (user.role === "employer") {
    const jobIds = await Job.find({ postedBy: user._id }).distinct("_id");
    await Application.deleteMany({ job: { $in: jobIds } });
    await Job.deleteMany({ postedBy: user._id });
  } else {
    await Application.deleteMany({ applicant: user._id });
  }

  await user.deleteOne();
  res.json({ success: true, message: "User and related data removed" });
});

exports.getAllJobs = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const jobs = await Job.find(filter).populate("postedBy", "name email companyName").sort({ createdAt: -1 });
  res.json({ success: true, count: jobs.length, jobs });
});

exports.getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate("postedBy", "name email companyName");
  if (!job) throw new AppError("Job not found", 404);
  res.json({ success: true, job });
});

exports.removeJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) throw new AppError("Job not found", 404);

  await Application.deleteMany({ job: job._id });
  await job.deleteOne();

  res.json({ success: true, message: "Job removed" });
});

exports.getStats = asyncHandler(async (req, res) => {
  const [usersByRole, jobsByStatus, applicationsByStatus] = await Promise.all([
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    Job.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Application.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  const toObj = (arr) => arr.reduce((acc, item) => ({ ...acc, [item._id]: item.count }), {});

  res.json({
    success: true,
    stats: {
      users: toObj(usersByRole),
      jobs: toObj(jobsByStatus),
      applications: toObj(applicationsByStatus),
    },
  });
});
