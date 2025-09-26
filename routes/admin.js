const express = require("express")
const router = express.Router()
const Alert = require("../models/Alert")
const NotificationDelivery = require("../models/NotificationDelivery")
const UserAlertPreference = require("../models/UserAlertPreference")
const NotificationService = require("../services/NotificationService")
const { auth, adminAuth } = require("../middleware/auth")

// Apply auth middleware to all admin routes
router.use(auth)
router.use(adminAuth)

// Create Alert
router.post("/alerts", async (req, res) => {
  try {
    const alertData = {
      ...req.body,
      createdBy: req.user._id,
    }

    const alert = new Alert(alertData)
    await alert.save()

    // Immediately deliver to eligible users
    const eligibleUsers = await NotificationService.getEligibleUsers(alert)
    await NotificationService.deliverAlert(alert, eligibleUsers)

    res.status(201).json(alert)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// Update Alert
router.put("/alerts/:id", async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })

    if (!alert) {
      return res.status(404).json({ message: "Alert not found" })
    }

    res.json(alert)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// List Alerts with Filters
router.get("/alerts", async (req, res) => {
  try {
    const { severity, status, audience, page = 1, limit = 10 } = req.query

    const query = {}

    if (severity) query.severity = severity
    if (status === "active") query.isActive = true
    if (status === "archived") query.isArchived = true
    if (audience) query.visibility = audience

    const alerts = await Alert.find(query)
      .populate("createdBy", "name email")
      .populate("targetTeam", "name")
      .populate("targetUser", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)

    const total = await Alert.countDocuments(query)

    res.json({
      alerts,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Analytics
router.get("/analytics", async (req, res) => {
  try {
    // Total alerts created
    const totalAlerts = await Alert.countDocuments()

    // Alerts delivered vs read
    const totalDelivered = await NotificationDelivery.countDocuments()
    const totalRead = await UserAlertPreference.countDocuments({ isRead: true })

    // Snoozed counts
    const totalSnoozed = await UserAlertPreference.countDocuments({
      snoozedUntil: { $gt: new Date() },
    })

    // Breakdown by severity
    const severityBreakdown = await Alert.aggregate([
      {
        $group: {
          _id: "$severity",
          count: { $sum: 1 },
        },
      },
    ])

    // Recent activity (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentAlerts = await Alert.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    })

    res.json({
      totalAlerts,
      totalDelivered,
      totalRead,
      totalSnoozed,
      severityBreakdown,
      recentAlerts,
      readRate: totalDelivered > 0 ? ((totalRead / totalDelivered) * 100).toFixed(2) : 0,
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
