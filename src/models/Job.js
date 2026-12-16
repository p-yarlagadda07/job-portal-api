const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    companyName: { type: String, required: true, trim: true },
    description: { type: String, required: true, minlength: 20 },
    location: { type: String, required: true, trim: true },
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "internship", "contract", "remote"],
      required: true,
    },
    salary: {
      min: { type: Number, min: 0 },
      max: { type: Number, min: 0 },
      currency: { type: String, default: "INR", uppercase: true },
    },
    skillsRequired: [{ type: String, trim: true, lowercase: true }],
    experience: {
      min: { type: Number, default: 0, min: 0 },
      max: { type: Number, min: 0 },
    },
    postedAt: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["open", "closed"],
      default: "open",
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

jobSchema.pre("validate", function () {
  if (this.salary && this.salary.min != null && this.salary.max != null && this.salary.min > this.salary.max) {
    this.invalidate("salary.max", "Max salary should be greater than min salary");
  }
  if (this.experience && this.experience.max != null && this.experience.min > this.experience.max) {
    this.invalidate("experience.max", "Max experience should be greater than min experience");
  }
});

jobSchema.index({ title: "text", description: "text", companyName: "text" });

module.exports = mongoose.model("Job", jobSchema);
