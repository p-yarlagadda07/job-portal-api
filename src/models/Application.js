const mongoose = require("mongoose");

const STATUSES = ["applied", "reviewing", "shortlisted", "rejected", "hired"];

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    coverLetter: { type: String, trim: true, maxlength: 2000 },
    resumeLink: { type: String, trim: true },
    status: {
      type: String,
      enum: STATUSES,
      default: "applied",
    },
    statusHistory: [
      {
        status: { type: String, enum: STATUSES },
        note: String,
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;
module.exports.STATUSES = STATUSES;
