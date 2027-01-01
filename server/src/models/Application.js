import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, "Company is required."],
      trim: true,
      maxlength: [100, "Company must be 100 characters or fewer."],
    },
    role: {
      type: String,
      required: [true, "Job title is required."],
      trim: true,
      maxlength: [100, "Job title must be 100 characters or fewer."],
    },
    location: { type: String, trim: true, maxlength: 100, default: "" },
    jobUrl: {
      type: String,
      trim: true,
      default: "",
      validate: {
        validator: (value) =>
          !value ||
          (URL.canParse(value) && ["http:", "https:"].includes(new URL(value).protocol)),
        message: "Job listing URL must be a valid HTTP or HTTPS URL.",
      },
    },
    status: {
      type: String,
      enum: ["Applied", "Interview", "Offer", "Rejected"],
      default: "Applied",
    },
    dateApplied: {
      type: Date,
      required: [true, "Date applied is required."],
    },
    notes: { type: String, trim: true, maxlength: 1000, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Application", applicationSchema);
