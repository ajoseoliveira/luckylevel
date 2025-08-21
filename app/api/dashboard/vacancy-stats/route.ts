import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: applications, error: appError } = await supabase
      .from("applications")
      .select("created_at, status")
      .eq("user_id", user.id)
      .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
      .order("created_at", { ascending: true })

    if (appError) {
      console.error("Error fetching applications:", appError)
      return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 })
    }

    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    const vacancyStats = dayNames.map((day, index) => {
      const dayStart = new Date(Date.now() - (6 - index) * 24 * 60 * 60 * 1000)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(dayStart)
      dayEnd.setHours(23, 59, 59, 999)

      const dayApplications =
        applications?.filter((app) => {
          const appDate = new Date(app.created_at)
          return appDate >= dayStart && appDate <= dayEnd
        }) || []

      const interviews = dayApplications.filter((app) => app.status === "interview").length

      return {
        day,
        applicationsSent: dayApplications.length,
        interviews: interviews,
      }
    })

    return NextResponse.json(vacancyStats)
  } catch (error) {
    console.error("Error fetching vacancy stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
