require("dotenv").config()
const mongoose = require("mongoose")

// Import models
const User = require("../models/User")
const Team = require("../models/Team")
const Alert = require("../models/Alert")
const NotificationDelivery = require("../models/NotificationDelivery")
const UserAlertPreference = require("../models/UserAlertPreference")

const resetDatabase = async () => {
  try {
    console.log("🔄 Connecting to MongoDB...")
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    console.log("🗑️  Clearing all collections...")

    // Clear all collections
    await User.deleteMany({})
    await Team.deleteMany({})
    await Alert.deleteMany({})
    await NotificationDelivery.deleteMany({})
    await UserAlertPreference.deleteMany({})

    console.log("✅ Database reset complete!")
    console.log('💡 Run "npm run seed" to populate with sample data')
  } catch (error) {
    console.error("❌ Error resetting database:", error)
  } finally {
    await mongoose.connection.close()
    process.exit(0)
  }
}

resetDatabase()
