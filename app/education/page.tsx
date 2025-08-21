import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import EducationManagement from "@/components/education-management"
import { AuthGuard } from "@/components/auth-guard"

export default async function EducationPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Education Management</h1>
            <p className="text-gray-600 mt-2">Manage your educational background and qualifications</p>
          </div>

          <Suspense fallback={<div className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>}>
            <EducationManagement />
          </Suspense>
        </div>
      </div>
    </AuthGuard>
  )
}
