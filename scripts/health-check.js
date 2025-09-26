require("dotenv").config()
const mongoose = require("mongoose")
const http = require("http")

const checkDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ Database connection: OK")
    await mongoose.connection.close()
    return true
  } catch (error) {
    console.log("❌ Database connection: FAILED")
    console.log("   Error:", error.message)
    return false
  }
}

const checkAPI = () => {
  return new Promise((resolve) => {
    const port = process.env.PORT || 5000
    const options = {
      hostname: "localhost",
      port: port,
      path: "/api/health",
      method: "GET",
      timeout: 5000,
    }

    const req = http.request(options, (res) => {
      if (res.statusCode === 200) {
        console.log("✅ API server: OK")
        resolve(true)
      } else {
        console.log(`❌ API server: FAILED (Status: ${res.statusCode})`)
        resolve(false)
      }
    })

    req.on("error", (error) => {
      console.log("❌ API server: FAILED")
      console.log("   Error:", error.message)
      resolve(false)
    })

    req.on("timeout", () => {
      console.log("❌ API server: TIMEOUT")
      req.destroy()
      resolve(false)
    })

    req.end()
  })
}

const runHealthCheck = async () => {
  console.log("🏥 Running health check...\n")

  const dbStatus = await checkDatabase()
  const apiStatus = await checkAPI()

  console.log("\n📊 Health Check Summary:")
  console.log(`   Database: ${dbStatus ? "✅ Healthy" : "❌ Unhealthy"}`)
  console.log(`   API Server: ${apiStatus ? "✅ Healthy" : "❌ Unhealthy"}`)

  const overallHealth = dbStatus && apiStatus
  console.log(`   Overall: ${overallHealth ? "✅ System Healthy" : "❌ System Issues Detected"}`)

  process.exit(overallHealth ? 0 : 1)
}

runHealthCheck()
