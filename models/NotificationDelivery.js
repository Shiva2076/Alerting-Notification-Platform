const mongoose = require("mongoose")

const notificationDeliverySchema = new mongoose.Schema(
  {
    alert: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Alert",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["delivered", "read", "failed"],
      default: "delivered",
    },
    deliveryMethod: {
      type: String,
      enum: ["in-app"],
      default: "in-app",
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("NotificationDelivery", notificationDeliverySchema)
