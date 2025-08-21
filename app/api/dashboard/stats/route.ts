import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const [
      { count: applicationsSent },
      { count: profileViewed },
      { count: unreadMessages },
      { count: interviewsScheduled },
    ] = await Promise.all([
      supabase.from("applications").select("*", { count: "exact", head: true }).eq("user_id", user.id),
      supabase.from("profile_views").select("*", { count: "exact", head: true }).eq("viewed_user_id", user.id),
      supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("recipient_id", user.id)
        .eq("read", false),
      supabase
        .from("interviews")
        .select("*", { count: "exact", head: true })
        .eq("candidate_id", user.id)
        .gte("scheduled_at", new Date().toISOString()),
    ])

    const stats = {
      interviewsScheduled: interviewsScheduled || 0,
      applicationsSent: applicationsSent || 0,
      profileViewed: profileViewed || 0,
      unreadMessages: unreadMessages || 0,
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Error fetching dashboard stats:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
