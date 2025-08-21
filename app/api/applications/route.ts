import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type") // 'sent' or 'received'

    let query = supabase
      .from("job_applications")
      .select(`
        *,
        job_posts!job_applications_job_post_id_fkey(
          title,
          company_name,
          location,
          salary_min,
          salary_max,
          currency
        ),
        users!job_applications_applicant_id_fkey(
          full_name,
          email,
          avatar_url
        )
      `)
      .order("applied_at", { ascending: false })

    if (type === "sent") {
      query = query.eq("applicant_id", user.id)
    } else if (type === "received") {
      // Get applications for jobs posted by this user
      query = query.in("job_post_id", supabase.from("job_posts").select("id").eq("user_id", user.id))
    }

    const { data: applications, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ applications })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
