import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const status = {
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
    environment: process.env.NODE_ENV,
    services: {
      database: "unknown",
      storage: "unknown",
      auth: "unknown",
    },
  }

  try {
    const supabase = createClient()

    // Test database connection
    const { error: dbError } = await supabase.from("profiles").select("count", { count: "exact", head: true })
    status.services.database = dbError ? "unhealthy" : "healthy"

    // Test storage connection
    const { data: buckets, error: storageError } = await supabase.storage.listBuckets()
    status.services.storage = storageError ? "unhealthy" : "healthy"

    // Test auth service
    const { data: authData, error: authError } = await supabase.auth.getSession()
    status.services.auth = authError ? "unhealthy" : "healthy"

    // Overall status
    const allHealthy = Object.values(status.services).every((service) => service === "healthy")
    status.status = allHealthy ? "healthy" : "degraded"

    return NextResponse.json(status, {
      status: allHealthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        ...status,
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 },
    )
  }
}
