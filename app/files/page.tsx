import { Suspense } from "react"
import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import FilesManagement from "@/components/files-management"
import { AuthGuard } from "@/components/auth-guard"

export default async function FilesPage() {
  const supabase = createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    redirect("/auth/login")
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">File Management</h1>
            <p className="text-gray-600 mt-2">Manage your uploaded documents, resumes, and files</p>
          </div>

          <Suspense fallback={<div>Loading files...</div>}>
            <FilesManagement />
          </Suspense>
        </div>
      </div>
    </AuthGuard>
  )
}
