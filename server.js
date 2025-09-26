require("dotenv").config()
const express = require("express")
const cors = require("cors")
const connectDB = require("./config/database")

// Import routes
const adminRoutes = require("./routes/admin")
const userRoutes = require("./routes/user")
const authRoutes = require("./routes/auth")

// Import services
const ReminderService = require("./services/ReminderService")

const app = express()

// Connect to database
connectDB()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/user", userRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log("Reminder service started")
})
