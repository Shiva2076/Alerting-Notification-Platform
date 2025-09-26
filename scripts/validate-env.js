const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET", "PORT"]

const optionalEnvVars = ["NODE_ENV"]

const validateEnvironment = () => {
  console.log("🔍 Validating environment variables...\n")

  let isValid = true

  // Check required variables
  console.log("Required variables:")
  requiredEnvVars.forEach((varName) => {
    const value = process.env[varName]
    if (value) {
      console.log(`   ✅ ${varName}: Set`)
    } else {
      console.log(`   ❌ ${varName}: Missing`)
      isValid = false
    }
  })

  // Check optional variables
  console.log("\nOptional variables:")
  optionalEnvVars.forEach((varName) => {
    const value = process.env[varName]
    if (value) {
      console.log(`   ✅ ${varName}: ${value}`)
    } else {
      console.log(`   ⚠️  ${varName}: Not set (using default)`)
    }
  })

  // Validate specific values
  console.log("\nValidation checks:")

  // Check MongoDB URI format
  const mongoUri = process.env.MONGODB_URI
  if (mongoUri && mongoUri.startsWith("mongodb")) {
    console.log("   ✅ MONGODB_URI: Valid format")
  } else if (mongoUri) {
    console.log("   ❌ MONGODB_URI: Invalid format")
    isValid = false
  }

  // Check JWT secret strength
  const jwtSecret = process.env.JWT_SECRET
  if (jwtSecret && jwtSecret.length >= 32) {
    console.log("   ✅ JWT_SECRET: Strong")
  } else if (jwtSecret && jwtSecret.length < 32) {
    console.log("   ⚠️  JWT_SECRET: Weak (consider using 32+ characters)")
  }

  // Check port
  const port = process.env.PORT
  if (port && !isNaN(port) && Number.parseInt(port) > 0 && Number.parseInt(port) < 65536) {
    console.log(`   ✅ PORT: Valid (${port})`)
  } else if (port) {
    console.log(`   ❌ PORT: Invalid (${port})`)
    isValid = false
  }

  console.log(`\n${isValid ? "✅" : "❌"} Environment validation: ${isValid ? "PASSED" : "FAILED"}`)

  if (!isValid) {
    console.log("\n💡 Please check your .env file and ensure all required variables are set.")
  }

  return isValid
}

if (require.main === module) {
  const isValid = validateEnvironment()
  process.exit(isValid ? 0 : 1)
}

module.exports = { validateEnvironment }
