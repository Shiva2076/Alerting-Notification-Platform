const cron = require("node-cron")
const Alert = require("../models/Alert")
const UserAlertPreference = require("../models/UserAlertPreference")
const NotificationService = require("./NotificationService")

class ReminderService {
  constructor() {
    this.startReminderJob()
  }

  startReminderJob() {
    // Run every hour to check for reminders
    cron.schedule("0 * * * *", async () => {
      console.log("Running reminder check...")
      await this.processReminders()
    })
  }

  async processReminders() {
    try {
      const now = new Date()

      // Find active alerts that haven't expired
      const activeAlerts = await Alert.find({
        isActive: true,
        isArchived: false,
        startTime: { $lte: now },
        expiryTime: { $gt: now },
      })

      for (const alert of activeAlerts) {
        await this.processAlertReminders(alert, now)
      }
    } catch (error) {
      console.error("Error processing reminders:", error)
    }
  }

  async processAlertReminders(alert, now) {
    const eligibleUsers = await NotificationService.getEligibleUsers(alert)

    for (const user of eligibleUsers) {
      const preference = await UserAlertPreference.findOne({
        user: user._id,
        alert: alert._id,
      })

      // Skip if user has snoozed and snooze period hasn't expired
      if (preference?.snoozedUntil && preference.snoozedUntil > now) {
        continue
      }

      // Check if enough time has passed since last notification
      const hoursSinceLastNotification = preference?.lastNotified
        ? (now - preference.lastNotified) / (1000 * 60 * 60)
        : Number.POSITIVE_INFINITY

      if (hoursSinceLastNotification >= alert.reminderFrequency) {
        await NotificationService.deliverAlert(alert, [user])
      }
    }
  }
}

module.exports = new ReminderService()
