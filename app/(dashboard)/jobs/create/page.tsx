import { CreateJobForm } from "@/components/create-job-form"
import { BackButton } from "@/components/back-button"

export default function CreateJobPage() {
  const mockUser = {
    id: "mock-user-id",
    email: "user@example.com",
    aud: "authenticated",
    role: "authenticated",
  }

  const mockUserData = {
    id: mockUser.id,
    full_name: "Premium User",
    email: mockUser.email,
    is_premium: true,
    avatar_url: "/angelica-illustration.png",
    created_at: new Date().toISOString(),
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-4 md:py-8 px-4 md:px-6">
        <BackButton href="/jobs" label="Back to Jobs" />

        <div className="mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Post a Job Opportunity</h1>
          <p className="text-base md:text-lg text-gray-600">
            Find the perfect candidate for your team. Reach thousands of qualified professionals.
          </p>
        </div>

        <CreateJobForm user={mockUser} userData={mockUserData} />
      </div>
    </div>
  )
}
