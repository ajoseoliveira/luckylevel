import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"

export default async function CompaniesPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: jobPosts } = await supabase
    .from("job_posts")
    .select("company, title, location, created_at")
    .not("company", "is", null)
    .order("created_at", { ascending: false })

  const companies =
    jobPosts?.reduce((acc: any, post: any) => {
      if (post.company) {
        if (!acc[post.company]) {
          acc[post.company] = { name: post.company, jobs: [] }
        }
        acc[post.company].jobs.push(post)
      }
      return acc
    }, {}) || {}

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">Companies</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(companies).map((company: any) => (
          <div key={company.name} className="bg-white rounded-lg border p-6 hover:shadow-md transition-shadow">
            <h3 className="text-lg font-semibold mb-2">{company.name}</h3>
            <p className="text-gray-600 mb-4">
              {company.jobs.length} job{company.jobs.length !== 1 ? "s" : ""} available
            </p>
            <div className="space-y-2">
              {company.jobs.slice(0, 3).map((job: any, index: number) => (
                <div key={index} className="text-sm">
                  <p className="font-medium">{job.title}</p>
                  <p className="text-gray-500">{job.location}</p>
                </div>
              ))}
              {company.jobs.length > 3 && <p className="text-sm text-blue-600">+{company.jobs.length - 3} more jobs</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
