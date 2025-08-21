import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { cover_letter, resume_url } = body

    // Check if user already applied
    const { data: existingApplication } = await supabase
      .from("job_applications")
      .select("id")
      .eq("job_post_id", params.id)
      .eq("applicant_id", user.id)
      .single()

    if (existingApplication) {
      return NextResponse.json({ error: "Already applied to this job" }, { status: 400 })
    }

    const { data: application, error } = await supabase
      .from("job_applications")
      .insert({
        job_post_id: params.id,
        applicant_id: user.id,
        cover_letter,
        resume_url,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ application }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
