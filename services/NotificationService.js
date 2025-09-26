const NotificationDelivery = require("../models/NotificationDelivery")
const UserAlertPreference = require("../models/UserAlertPreference")
const User = require("../models/User")

class NotificationService {
  // Strategy Pattern for different notification channels
  constructor() {
    this.channels = {
      "in-app": this.deliverInApp.bind(this),
    }
  }

  async deliverAlert(alert, users) {
    const deliveries = []

    for (const user of users) {
      try {
        const delivery = await this.channels[alert.deliveryType](alert, user)
        deliveries.push(delivery)

        // Update user alert preference
        await UserAlertPreference.findOneAndUpdate(
          { user: user._id, alert: alert._id },
          {
            user: user._id,
            alert: alert._id,
            lastNotified: new Date(),
          },
          { upsert: true, new: true },
        )
      } catch (error) {
        console.error(`Failed to deliver alert ${alert._id} to user ${user._id}:`, error)
      }
    }

    return deliveries
  }

  async deliverInApp(alert, user) {
    return await NotificationDelivery.create({
      alert: alert._id,
      user: user._id,
      status: "delivered",
      deliveryMethod: "in-app",
    })
  }

  async getEligibleUsers(alert) {
    let query = {}

    switch (alert.visibility) {
      case "org":
        // All users in organization
        query = {}
        break
      case "team":
        // Users in specific team
        query = { team: alert.targetTeam }
        break
      case "user":
        // Specific user
        query = { _id: alert.targetUser }
        break
    }

    return await User.find(query).populate("team")
  }
}

module.exports = new NotificationService()
