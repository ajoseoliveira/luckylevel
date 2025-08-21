import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const jobType = searchParams.get("job_type")
    const location = searchParams.get("location")
    const search = searchParams.get("search")

    let query = supabase
      .from("job_posts")
      .select(`
        *,
        users!job_posts_user_id_fkey(
          full_name,
          avatar_url,
          is_premium
        )
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (jobType) {
      query = query.eq("job_type", jobType)
    }

    if (location) {
      query = query.ilike("location", `%${location}%`)
    }

    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%,company_name.ilike.%${search}%`)
    }

    const from = (page - 1) * limit
    const to = from + limit - 1

    const { data: jobs, error, count } = await query.range(from, to)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      jobs,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })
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

    const { data: userData } = await supabase.from("profiles").select("is_premium").eq("id", user.id).maybeSingle()

    if (!userData?.is_premium) {
      return NextResponse.json({ error: "Premium subscription required" }, { status: 403 })
    }

    const body = await request.json()
    const {
      title,
      description,
      company_name,
      location,
      job_type,
      salary_min,
      salary_max,
      currency,
      requirements,
      benefits,
    } = body

    const { data: job, error } = await supabase
      .from("job_posts")
      .insert({
        user_id: user.id,
        title,
        description,
        company_name,
        location,
        job_type,
        salary_min,
        salary_max,
        currency,
        requirements,
        benefits,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ job }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
