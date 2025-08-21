import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = createClient()

    // Clean up expired sessions
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    await supabase.from("user_sessions").delete().lt("created_at", thirtyDaysAgo.toISOString())

    // Clean up old notifications
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    await supabase.from("notifications").delete().eq("is_read", true).lt("created_at", sevenDaysAgo.toISOString())

    // Clean up expired job posts
    await supabase.from("job_posts").update({ is_active: false }).lt("expires_at", new Date().toISOString())

    // Clean up old webhook logs
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    await supabase.from("webhook_logs").delete().lt("processed_at", oneWeekAgo.toISOString())

    return NextResponse.json({
      success: true,
      message: "Cleanup completed successfully",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Cleanup cron job failed:", error)

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        timestamp: new Date().toISOString(),
      },
      { status: 500 },
    )
  }
}
