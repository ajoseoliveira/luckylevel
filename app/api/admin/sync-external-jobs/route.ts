import { type NextRequest, NextResponse } from "next/server"
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

// Mock data for demonstration - replace with actual ATS API calls
const mockGreenhouseJobs = [
  {
    id: "gh-001",
    title: "Senior Game Developer",
    company: "Riot Games",
    location: "Los Angeles, CA",
    description: "Join our team building League of Legends...",
    requirements: ["5+ years game development", "Unity/Unreal experience"],
    salary_min: 120000,
    salary_max: 180000,
    remote: true,
    posted_date: new Date().toISOString(),
  },
]

const mockLeverJobs = [
  {
    id: "lv-001",
    title: "Unity Developer",
    company: "Unity Technologies",
    location: "San Francisco, CA",
    description: "Help build the future of game development...",
    requirements: ["Unity expertise", "C# programming"],
    salary_min: 110000,
    salary_max: 160000,
    remote: false,
    posted_date: new Date().toISOString(),
  },
]

async function fetchGreenhouseJobs() {
  // In production, this would call the actual Greenhouse API
  // const companies = process.env.GREENHOUSE_COMPANIES?.split(',') || []
  // const jobs = []
  // for (const company of companies) {
  //   const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${company}/jobs`)
  //   const companyJobs = await response.json()
  //   jobs.push(...companyJobs.jobs)
  // }
  return mockGreenhouseJobs
}

async function fetchLeverJobs() {
  // In production, this would call the actual Lever API
  // const companies = process.env.LEVER_COMPANIES?.split(',') || []
  // const jobs = []
  // for (const company of companies) {
  //   const response = await fetch(`https://api.lever.co/v0/postings/${company}`)
  //   const companyJobs = await response.json()
  //   jobs.push(...companyJobs)
  // }
  return mockLeverJobs
}

export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    const cronSecret = request.headers.get("x-cron-secret")
    if (cronSecret !== process.env.CRON_SECRET) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createRouteHandlerClient({ cookies })
    const { source } = await request.json()

    let importedJobs = 0
    const errors: string[] = []

    // Fetch from Greenhouse
    if (!source || source === "Greenhouse") {
      try {
        const greenhouseJobs = await fetchGreenhouseJobs()

        for (const job of greenhouseJobs) {
          const { error } = await supabase.from("external_jobs").upsert(
            {
              external_id: job.id,
              source: "greenhouse",
              title: job.title,
              company: job.company,
              location: job.location,
              description: job.description,
              requirements: job.requirements,
              salary_min: job.salary_min,
              salary_max: job.salary_max,
              remote: job.remote,
              posted_date: job.posted_date,
              is_active: true,
              last_synced: new Date().toISOString(),
            },
            {
              onConflict: "external_id,source",
            },
          )

          if (error) {
            errors.push(`Greenhouse job ${job.id}: ${error.message}`)
          } else {
            importedJobs++
          }
        }
      } catch (error) {
        errors.push(`Greenhouse API error: ${error}`)
      }
    }

    // Fetch from Lever
    if (!source || source === "Lever") {
      try {
        const leverJobs = await fetchLeverJobs()

        for (const job of leverJobs) {
          const { error } = await supabase.from("external_jobs").upsert(
            {
              external_id: job.id,
              source: "lever",
              title: job.title,
              company: job.company,
              location: job.location,
              description: job.description,
              requirements: job.requirements,
              salary_min: job.salary_min,
              salary_max: job.salary_max,
              remote: job.remote,
              posted_date: job.posted_date,
              is_active: true,
              last_synced: new Date().toISOString(),
            },
            {
              onConflict: "external_id,source",
            },
          )

          if (error) {
            errors.push(`Lever job ${job.id}: ${error.message}`)
          } else {
            importedJobs++
          }
        }
      } catch (error) {
        errors.push(`Lever API error: ${error}`)
      }
    }

    return NextResponse.json({
      success: true,
      imported: importedJobs,
      errors: errors.length > 0 ? errors : undefined,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[SERVER] External jobs sync error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
