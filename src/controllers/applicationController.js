const Application = require("../models/Application");
const Job = require("../models/Job");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

exports.applyForJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);

  if (job.status !== "open" || job.deadline < new Date()) {
    throw new AppError("This job is no longer accepting applications", 400);
  }

  const alreadyApplied = await Application.exists({ job: job._id, applicant: req.user._id });
  if (alreadyApplied) {
    throw new AppError("You have already applied for this job", 409);
  }

  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    coverLetter: req.body.coverLetter,
    resumeLink: req.body.resumeLink,
    statusHistory: [{ status: "applied" }],
  });

  res.status(201).json({ success: true, application });
});

exports.getMyApplications = asyncHandler(async (req, res) => {
  const filter = { applicant: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const applications = await Application.find(filter)
    .populate("job", "title companyName location employmentType status deadline")
    .sort({ createdAt: -1 });

  res.json({ success: true, count: applications.length, applications });
});

exports.getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate("job", "title companyName location postedBy")
    .populate("applicant", "name email phone location skills experience education");

  if (!application) throw new AppError("Application not found", 404);

  const isApplicant = application.applicant._id.equals(req.user._id);
  const isOwner = application.job && application.job.postedBy.equals(req.user._id);

  if (!isApplicant && !isOwner) {
    throw new AppError("You are not allowed to view this application", 403);
  }

  res.json({ success: true, application });
});

exports.getApplicationStatus = asyncHandler(async (req, res) => {
  const application = await Application.findOne({
    _id: req.params.id,
    applicant: req.user._id,
  })
    .select("status statusHistory job updatedAt")
    .populate("job", "title companyName");

  if (!application) throw new AppError("Application not found", 404);

  res.json({ success: true, application });
});

exports.getJobApplications = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) throw new AppError("Job not found", 404);

  if (!job.postedBy.equals(req.user._id)) {
    throw new AppError("You can only view applications for your own jobs", 403);
  }

  const filter = { job: job._id };
  if (req.query.status) filter.status = req.query.status;

  const applications = await Application.find(filter)
    .populate("applicant", "name email phone location skills experience education")
    .sort({ createdAt: -1 });

  res.json({ success: true, job: job.title, count: applications.length, applications });
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const application = await Application.findById(req.params.id).populate("job", "postedBy title");
  if (!application) throw new AppError("Application not found", 404);

  if (!application.job || !application.job.postedBy.equals(req.user._id)) {
    throw new AppError("You can only update applications for your own jobs", 403);
  }

  if (application.status === status) {
    throw new AppError(`Application is already marked as ${status}`, 400);
  }

  application.status = status;
  application.statusHistory.push({ status, note });
  await application.save();

  res.json({ success: true, application });
});
