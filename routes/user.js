const express = require("express")
const router = express.Router()
const Alert = require("../models/Alert")
const UserAlertPreference = require("../models/UserAlertPreference")
const NotificationDelivery = require("../models/NotificationDelivery")
const { auth } = require("../middleware/auth")

// Apply auth middleware to all user routes
router.use(auth)

// Get User's Alerts
router.get("/alerts", async (req, res) => {
  try {
    const now = new Date()
    const user = req.user

    // Build query for alerts visible to user
    const alertQuery = {
      isActive: true,
      isArchived: false,
      startTime: { $lte: now },
      expiryTime: { $gt: now },
      $or: [
        { visibility: "org" },
        { visibility: "team", targetTeam: user.team._id },
        { visibility: "user", targetUser: user._id },
      ],
    }

    const alerts = await Alert.find(alertQuery)
      .populate("createdBy", "name")
      .populate("targetTeam", "name")
      .sort({ severity: 1, createdAt: -1 }) // Critical first

    // Get user preferences for these alerts
    const alertIds = alerts.map((alert) => alert._id)
    const preferences = await UserAlertPreference.find({
      user: user._id,
      alert: { $in: alertIds },
    })

    const preferencesMap = preferences.reduce((acc, pref) => {
      acc[pref.alert.toString()] = pref
      return acc
    }, {})

    // Combine alerts with preferences
    const alertsWithPreferences = alerts.map((alert) => ({
      ...alert.toObject(),
      isRead: preferencesMap[alert._id.toString()]?.isRead || false,
      snoozedUntil: preferencesMap[alert._id.toString()]?.snoozedUntil || null,
      isSnoozed: preferencesMap[alert._id.toString()]?.snoozedUntil > now,
    }))

    res.json(alertsWithPreferences)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Mark Alert as Read/Unread
router.post("/alerts/:id/read", async (req, res) => {
  try {
    const { isRead = true } = req.body

    const preference = await UserAlertPreference.findOneAndUpdate(
      { user: req.user._id, alert: req.params.id },
      {
        user: req.user._id,
        alert: req.params.id,
        isRead,
      },
      { upsert: true, new: true },
    )

    res.json(preference)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Snooze Alert
router.post("/alerts/:id/snooze", async (req, res) => {
  try {
    // Snooze until end of day
    const endOfDay = new Date()
    endOfDay.setHours(23, 59, 59, 999)

    const preference = await UserAlertPreference.findOneAndUpdate(
      { user: req.user._id, alert: req.params.id },
      {
        user: req.user._id,
        alert: req.params.id,
        snoozedUntil: endOfDay,
      },
      { upsert: true, new: true },
    )

    res.json(preference)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Get Snoozed Alerts History
router.get("/alerts/snoozed", async (req, res) => {
  try {
    const preferences = await UserAlertPreference.find({
      user: req.user._id,
      snoozedUntil: { $exists: true, $ne: null },
    })
      .populate({
        path: "alert",
        populate: {
          path: "createdBy",
          select: "name",
        },
      })
      .sort({ updatedAt: -1 })

    res.json(preferences)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
