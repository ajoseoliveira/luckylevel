import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()

    const { data: job, error } = await supabase
      .from("job_posts")
      .select(`
        *,
        users!job_posts_user_id_fkey(
          full_name,
          avatar_url,
          is_premium
        )
      `)
      .eq("id", params.id)
      .eq("is_active", true)
      .single()

    if (error) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 })
    }

    return NextResponse.json({ job })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
