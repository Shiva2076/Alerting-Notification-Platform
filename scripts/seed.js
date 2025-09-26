require("dotenv").config()
const mongoose = require("mongoose")
const User = require("../models/User")
const Team = require("../models/Team")
const Alert = require("../models/Alert")

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("MongoDB Connected for seeding")
  } catch (error) {
    console.error("Database connection error:", error)
    process.exit(1)
  }
}

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({})
    await Team.deleteMany({})
    await Alert.deleteMany({})

    console.log("Cleared existing data")

    // Create teams
    const teams = await Team.create([
      { name: "Engineering", description: "Software development team" },
      { name: "Marketing", description: "Marketing and growth team" },
      { name: "Operations", description: "Operations and support team" },
    ])

    console.log(
      "Created teams:",
      teams.map((t) => t.name),
    )

    // Create users (2 admins + 5 users per team)
    const users = []

    // Create admins
    const adminUsers = await User.create([
      {
        name: "Admin One",
        email: "admin1@company.com",
        role: "admin",
        team: teams[0]._id,
      },
      {
        name: "Admin Two",
        email: "admin2@company.com",
        role: "admin",
        team: teams[1]._id,
      },
    ])

    users.push(...adminUsers)

    // Create regular users for each team
    for (let i = 0; i < teams.length; i++) {
      const team = teams[i]
      const teamUsers = await User.create([
        {
          name: `${team.name} User 1`,
          email: `user1@${team.name.toLowerCase()}.com`,
          role: "user",
          team: team._id,
        },
        {
          name: `${team.name} User 2`,
          email: `user2@${team.name.toLowerCase()}.com`,
          role: "user",
          team: team._id,
        },
        {
          name: `${team.name} User 3`,
          email: `user3@${team.name.toLowerCase()}.com`,
          role: "user",
          team: team._id,
        },
        {
          name: `${team.name} User 4`,
          email: `user4@${team.name.toLowerCase()}.com`,
          role: "user",
          team: team._id,
        },
        {
          name: `${team.name} User 5`,
          email: `user5@${team.name.toLowerCase()}.com`,
          role: "user",
          team: team._id,
        },
      ])
      users.push(...teamUsers)
    }

    console.log("Created users:", users.length)

    // Create sample alerts
    const now = new Date()
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

    const alerts = await Alert.create([
      {
        title: "System Maintenance Scheduled",
        message:
          "Scheduled maintenance will occur tonight from 2 AM to 4 AM EST. Some services may be temporarily unavailable.",
        severity: "Warning",
        visibility: "org",
        startTime: now,
        expiryTime: tomorrow,
        createdBy: adminUsers[0]._id,
      },
      {
        title: "Critical Security Update Required",
        message: "Please update your passwords immediately. A security vulnerability has been detected.",
        severity: "Critical",
        visibility: "org",
        startTime: now,
        expiryTime: nextWeek,
        createdBy: adminUsers[1]._id,
      },
      {
        title: "New Feature Release",
        message: "We have released new dashboard features. Check out the updated interface!",
        severity: "Info",
        visibility: "team",
        targetTeam: teams[0]._id,
        startTime: now,
        expiryTime: nextWeek,
        createdBy: adminUsers[0]._id,
      },
      {
        title: "Marketing Campaign Launch",
        message: "Our new marketing campaign goes live tomorrow. Please review the materials.",
        severity: "Info",
        visibility: "team",
        targetTeam: teams[1]._id,
        startTime: now,
        expiryTime: tomorrow,
        createdBy: adminUsers[1]._id,
      },
    ])

    console.log("Created alerts:", alerts.length)

    console.log("\n=== SEED DATA SUMMARY ===")
    console.log(`Teams: ${teams.length}`)
    console.log(
      `Users: ${users.length} (${adminUsers.length} admins, ${users.length - adminUsers.length} regular users)`,
    )
    console.log(`Alerts: ${alerts.length}`)

    console.log("\n=== ADMIN USERS ===")
    adminUsers.forEach((admin) => {
      console.log(`${admin.name} (${admin.email})`)
    })

    console.log("\n=== TEAMS ===")
    teams.forEach((team) => {
      console.log(`${team.name}: ${team.description}`)
    })
  } catch (error) {
    console.error("Seeding error:", error)
  } finally {
    mongoose.connection.close()
  }
}

const runSeed = async () => {
  await connectDB()
  await seedData()
  console.log("\nSeeding completed!")
}

runSeed()
