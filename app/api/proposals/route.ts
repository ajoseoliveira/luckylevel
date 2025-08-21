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

    const { data: proposals, error } = await supabase
      .from("proposals")
      .select(`
        *,
        job_applications!proposals_application_id_fkey(
          job_posts!job_applications_job_post_id_fkey(
            title,
            company_name
          )
        ),
        from_user:users!proposals_from_user_id_fkey(
          full_name,
          avatar_url
        ),
        to_user:users!proposals_to_user_id_fkey(
          full_name,
          avatar_url
        )
      `)
      .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ proposals })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { application_id, to_user_id, message, offer_amount, currency } = body

    const { data: proposal, error } = await supabase
      .from("proposals")
      .insert({
        application_id,
        from_user_id: user.id,
        to_user_id,
        message,
        offer_amount,
        currency,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ proposal }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
