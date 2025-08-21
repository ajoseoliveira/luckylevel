import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import SignUpForm from "@/components/sign-up-form"
import { BackButton } from "@/components/back-button"

export default async function SignUpPage() {
  const supabase = createClient()

  try {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session) {
      redirect("/dashboard")
    }
  } catch (error) {
    // Continue to signup form if auth check fails
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <BackButton href="/" label="Back to Home" />

        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
          <SignUpForm />
        </div>
      </div>
    </div>
  )
}
