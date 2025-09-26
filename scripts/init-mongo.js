// MongoDB initialization script for Docker
var db
db = db.getSiblingDB("alerting_platform")

// Create collections
db.createCollection("users")
db.createCollection("teams")
db.createCollection("alerts")
db.createCollection("notificationdeliveries")
db.createCollection("useralertpreferences")

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true })
db.alerts.createIndex({ createdAt: -1 })
db.alerts.createIndex({ severity: 1 })
db.alerts.createIndex({ status: 1 })
db.alerts.createIndex({ assignedTo: 1 })
db.notificationdeliveries.createIndex({ alertId: 1 })
db.notificationdeliveries.createIndex({ userId: 1 })

print("Database initialized successfully")
