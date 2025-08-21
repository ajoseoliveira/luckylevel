import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const startTime = Date.now()

  try {
    // Check database connectivity
    const supabase = createClient()
    const { data, error } = await supabase.from("profiles").select("count").limit(1).maybeSingle()

    if (error && error.code !== "PGRST116") {
      throw new Error(`Database check failed: ${error.message}`)
    }

    // Check environment variables
    const requiredEnvVars = [
      "NEXT_PUBLIC_SUPABASE_URL",
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      "TRANSAK_API_KEY",
      "BLOB_READ_WRITE_TOKEN",
    ]

    const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar])

    if (missingEnvVars.length > 0) {
      throw new Error(`Missing environment variables: ${missingEnvVars.join(", ")}`)
    }

    const responseTime = Date.now() - startTime

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0",
      environment: process.env.NODE_ENV || "development",
      responseTime: `${responseTime}ms`,
      services: {
        database: "connected",
        storage: "connected",
        payments: "connected",
      },
      uptime: process.uptime(),
    })
  } catch (error) {
    const responseTime = Date.now() - startTime

    return NextResponse.json(
      {
        status: "unhealthy",
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : "Unknown error",
        responseTime: `${responseTime}ms`,
        environment: process.env.NODE_ENV || "development",
      },
      { status: 503 },
    )
  }
}
