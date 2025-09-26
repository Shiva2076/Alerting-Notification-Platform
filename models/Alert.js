const mongoose = require("mongoose")

const alertSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["Info", "Warning", "Critical"],
      required: true,
    },
    deliveryType: {
      type: String,
      enum: ["in-app"],
      default: "in-app",
    },
    reminderFrequency: {
      type: Number,
      default: 2, // hours
    },
    visibility: {
      type: String,
      enum: ["org", "team", "user"],
      required: true,
    },
    targetTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
    },
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    startTime: {
      type: Date,
      required: true,
    },
    expiryTime: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Alert", alertSchema)
