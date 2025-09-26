const mongoose = require("mongoose")

const userAlertPreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    alert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Alert",
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    snoozedUntil: {
      type: Date,
      default: null,
    },
    lastNotified: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
)

// Compound index to ensure one preference per user-alert pair
userAlertPreferenceSchema.index({ user: 1, alert: 1 }, { unique: true })

module.exports = mongoose.model("UserAlertPreference", userAlertPreferenceSchema)
