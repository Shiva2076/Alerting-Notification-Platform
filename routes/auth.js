const express = require("express")
const router = express.Router()
const jwt = require("jsonwebtoken")
const User = require("../models/User")

// Simple login for MVP (no password required)
router.post("/login", async (req, res) => {
  try {
    const { email } = req.body

    const user = await User.findOne({ email }).populate("team")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" })

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        team: user.team,
      },
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Get all users for switching (MVP only)
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().populate("team").select("-__v")
    res.json(users)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router
