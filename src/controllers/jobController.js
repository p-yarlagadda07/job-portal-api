const Job = require("../models/Job");
const Application = require("../models/Application");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

const EDITABLE = [
  "title",
  "companyName",
  "description",
  "location",
  "employmentType",
  "salary",
  "skillsRequired",
  "experience",
  "deadline",
  "status",
];

const findOwnJob = async (jobId, userId) => {
  const job = await Job.findById(jobId);
  if (!job) throw new AppError("Job not found", 404);
  if (job.postedBy.toString() !== userId.toString()) {
    throw new AppError("You can only manage your own job postings", 403);
  }
  return job;
};

exports.getJobs = asyncHandler(async (req, res) => {
  const { search, location, type, skill, minSalary } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  const filter = { status: "open", deadline: { $gte: new Date() } };

  if (search) filter.$text = { $search: search };
  if (location) filter.location = new RegExp(location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  if (type) filter.employmentType = type;
  if (skill) filter.skillsRequired = skill.toLowerCase();
  if (minSalary) filter["salary.max"] = { $gte: Number(minSalary) };

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate("postedBy", "name companyName")
      .sort({ postedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Job.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: jobs.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    jobs,
  });
});

exports.getJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id).populate("postedBy", "name companyName companyWebsite");
  if (!job) throw new AppError("Job not found", 404);
  res.json({ success: true, job });
});

exports.createJob = asyncHandler(async (req, res) => {
  const data = {};
  EDITABLE.forEach((key) => {
    if (req.body[key] !== undefined) data[key] = req.body[key];
  });

  data.companyName = data.companyName || req.user.companyName;
  if (!data.companyName) {
    throw new AppError("Company name is required", 400);
  }
  data.postedBy = req.user._id;

  const job = await Job.create(data);
  res.status(201).json({ success: true, job });
});

exports.getMyJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 }).lean();

  const counts = await Application.aggregate([
    { $match: { job: { $in: jobs.map((j) => j._id) } } },
    { $group: { _id: "$job", total: { $sum: 1 } } },
  ]);
  const countMap = {};
  counts.forEach((c) => (countMap[c._id.toString()] = c.total));

  const result = jobs.map((j) => ({ ...j, applicationCount: countMap[j._id.toString()] || 0 }));

  res.json({ success: true, count: result.length, jobs: result });
});

exports.getMyJob = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req.params.id, req.user._id);
  res.json({ success: true, job });
});

exports.updateJob = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req.params.id, req.user._id);

  EDITABLE.forEach((key) => {
    if (req.body[key] === undefined) return;
    if (key === "salary" || key === "experience") {
      job[key] = { ...(job[key] ? job[key].toObject() : {}), ...req.body[key] };
    } else {
      job[key] = req.body[key];
    }
  });

  await job.save();
  res.json({ success: true, job });
});

exports.deleteJob = asyncHandler(async (req, res) => {
  const job = await findOwnJob(req.params.id, req.user._id);

  await Application.deleteMany({ job: job._id });
  await job.deleteOne();

  res.json({ success: true, message: "Job deleted along with its applications" });
});
