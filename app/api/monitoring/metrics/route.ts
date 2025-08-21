import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    // Basic auth check for monitoring endpoints
    const authHeader = request.headers.get("authorization")
    const expectedAuth = `Bearer ${process.env.MONITORING_API_KEY}`

    if (!authHeader || authHeader !== expectedAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createClient()
    const metrics = {
      timestamp: new Date().toISOString(),
      system: await getSystemMetrics(),
      database: await getDatabaseMetrics(supabase),
      application: await getApplicationMetrics(supabase),
    }

    return NextResponse.json(metrics)
  } catch (error) {
    console.error("Error collecting metrics:", error)
    return NextResponse.json({ error: "Failed to collect metrics" }, { status: 500 })
  }
}

async function getSystemMetrics() {
  return {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    nodeVersion: process.version,
    platform: process.platform,
    environment: process.env.NODE_ENV,
  }
}

async function getDatabaseMetrics(supabase: any) {
  try {
    const startTime = Date.now()
    const { data, error } = await supabase.from("profiles").select("count", { count: "exact", head: true })
    const responseTime = Date.now() - startTime

    return {
      connectionStatus: error ? "error" : "healthy",
      responseTime,
      totalUsers: data?.length || 0,
      error: error?.message,
    }
  } catch (error) {
    return {
      connectionStatus: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}

async function getApplicationMetrics(supabase: any) {
  try {
    const [usersCount, jobsCount, postsCount] = await Promise.all([
      supabase.from("profiles").select("count", { count: "exact", head: true }),
      supabase.from("jobs").select("count", { count: "exact", head: true }),
      supabase.from("feed_posts").select("count", { count: "exact", head: true }),
    ])

    return {
      totalUsers: usersCount.count || 0,
      totalJobs: jobsCount.count || 0,
      totalPosts: postsCount.count || 0,
      lastUpdated: new Date().toISOString(),
    }
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to collect app metrics",
    }
  }
}
