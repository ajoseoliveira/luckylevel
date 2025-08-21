import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    const supabase = createClient()

    const { data: jobPosts, error } = await supabase
      .from("job_posts")
      .select("company, created_at")
      .not("company", "is", null)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching job posts:", error)
      return NextResponse.json({ error: "Failed to fetch companies" }, { status: 500 })
    }

    const companyStats = (jobPosts || []).reduce((acc: any, post: any) => {
      if (post.company) {
        acc[post.company] = (acc[post.company] || 0) + 1
      }
      return acc
    }, {})

    const companies = Object.entries(companyStats)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 10)
      .map(([name, vacancy_count]) => ({
        id: name.toLowerCase().replace(/\s+/g, "-"),
        name,
        vacancy_count,
        logo: `/generic-online-marketplace.png`,
        description: `Leading company with ${vacancy_count} active positions`,
      }))

    return NextResponse.json(companies)
  } catch (error) {
    console.error("Error fetching companies:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
