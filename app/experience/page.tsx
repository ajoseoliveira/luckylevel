import { Suspense } from "react"
import ExperienceManagement from "@/components/experience-management"

export default function ExperiencePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Experience Management</h1>
          <p className="text-gray-600 mt-2">Manage your professional experience and work history</p>
        </div>

        <Suspense
          fallback={
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          }
        >
          <ExperienceManagement />
        </Suspense>
      </div>
    </div>
  )
}
