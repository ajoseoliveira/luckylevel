export const PRODUCTION_CONFIG = {
  // API Configuration
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "https://luckylevel.com",
    timeout: 30000,
    retries: 3,
  },

  // Database Configuration
  database: {
    connectionPoolSize: 20,
    queryTimeout: 30000,
    idleTimeout: 300000,
  },

  // Cache Configuration
  cache: {
    defaultTTL: 5 * 60 * 1000, // 5 minutes
    maxSize: 1000,
    cleanupInterval: 5 * 60 * 1000,
  },

  // Security Configuration
  security: {
    rateLimiting: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: 100,
      authMaxRequests: 5,
    },
    cors: {
      origin: ["https://luckylevel.com", "https://www.luckylevel.com"],
      credentials: true,
    },
  },

  // Monitoring Configuration
  monitoring: {
    errorReporting: true,
    performanceTracking: true,
    analyticsEnabled: true,
    logLevel: "error",
  },

  // Feature Flags
  features: {
    maintenanceMode: false,
    newUserRegistration: true,
    paymentProcessing: true,
    fileUploads: true,
  },

  // External Services
  services: {
    transak: {
      environment: "production",
      apiKey: process.env.TRANSAK_API_KEY,
      webhookSecret: process.env.TRANSAK_WEBHOOK_SECRET,
    },
    supabase: {
      url: process.env.NEXT_PUBLIC_SUPABASE_URL,
      anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
    },
    blob: {
      token: process.env.BLOB_READ_WRITE_TOKEN,
    },
  },
}

// Environment validation
export function validateProductionConfig(): void {
  const requiredEnvVars = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_ANON_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "TRANSAK_API_KEY",
    "TRANSAK_WEBHOOK_SECRET",
    "BLOB_READ_WRITE_TOKEN",
  ]

  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName])

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(", ")}`)
  }

  console.log("✅ Production configuration validated successfully")
}

// Initialize production configuration
if (process.env.NODE_ENV === "production") {
  validateProductionConfig()
}
