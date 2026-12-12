
import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
    },

    role: {
      type: String,
      required: true,
      trim: true,
    },

    // Empty when an opportunity is only saved.
    date: {
      type: String,
      default: "",
    },

    deadline: {
      type: String,
      default: "",
    },

    applicationLink: {
      type: String,
      default: "",
      trim: true,
    },

    source: {
      type: String,
      default: "",
      trim: true,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      default: null,
    },

    status: {
      type: String,
      enum: [
        "Saved",
        "Applied",
        "Interview",
        "Under Review",
        "Rejected",
        "Offer",
      ],
      default: "Saved",
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model(
  "Application",
  applicationSchema
);

export default Application;
