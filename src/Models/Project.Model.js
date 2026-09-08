const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Main image for project card
    cardImage: {
      type: String,
      default: "",
    },

    // Additional images
    images: [
      {
        type: String,
      },
    ],

    dueDate: {
      type: Date,
      default: null,
    },

    // Admin = Admin assigned
    // Self = User self-assigned
    // Pool = Available for self-assignment
    assignmentType: {
      type: String,
      enum: ["Admin", "Self", "Pool"],
      default: "Pool",
    },

    // Null when project is in Project Pool
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserAccounts",
      default: null,
    },

    // Stored for easy display
    assignedToName: {
      type: String,
      default: "",
      trim: true,
    },

    assignedAt: {
      type: Date,
      default: null,
    },

    assignedBy: {
      type: String,
      default: "",
      trim: true,
    },

    startedAt: {
      type: Date,
      default: null,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes
ProjectSchema.index({ assignedTo: 1 });
ProjectSchema.index({ assignmentType: 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ dueDate: 1 });

module.exports = mongoose.model("Projects", ProjectSchema);