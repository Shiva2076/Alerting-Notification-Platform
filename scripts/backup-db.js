require("dotenv").config()
const mongoose = require("mongoose")
const fs = require("fs")
const path = require("path")

// Import models
const User = require("../models/User")
const Team = require("../models/Team")
const Alert = require("../models/Alert")
const NotificationDelivery = require("../models/NotificationDelivery")
const UserAlertPreference = require("../models/UserAlertPreference")

const backupDatabase = async () => {
  try {
    console.log("🔄 Connecting to MongoDB...")
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
    const backupDir = path.join(__dirname, "backups")

    // Create backups directory if it doesn't exist
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true })
    }

    const backupFile = path.join(backupDir, `backup-${timestamp}.json`)

    console.log("📦 Creating backup...")

    // Export all data
    const backup = {
      timestamp: new Date().toISOString(),
      data: {
        users: await User.find({}).lean(),
        teams: await Team.find({}).lean(),
        alerts: await Alert.find({}).lean(),
        notificationDeliveries: await NotificationDelivery.find({}).lean(),
        userAlertPreferences: await UserAlertPreference.find({}).lean(),
      },
    }

    // Write backup to file
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2))

    console.log(`✅ Backup created: ${backupFile}`)
    console.log(`📊 Backup contains:`)
    console.log(`   - Users: ${backup.data.users.length}`)
    console.log(`   - Teams: ${backup.data.teams.length}`)
    console.log(`   - Alerts: ${backup.data.alerts.length}`)
    console.log(`   - Notification Deliveries: ${backup.data.notificationDeliveries.length}`)
    console.log(`   - User Preferences: ${backup.data.userAlertPreferences.length}`)
  } catch (error) {
    console.error("❌ Error creating backup:", error)
  } finally {
    await mongoose.connection.close()
    process.exit(0)
  }
}

backupDatabase()
