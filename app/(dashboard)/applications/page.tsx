import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ApplicationsContent from "@/components/applications-content"

export default async function ApplicationsPage() {
  const supabase = createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  // Get user data from database
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("full_name, avatar_url, is_premium")
    .eq("id", user.id)
    .single()

  if (userError) {
    console.error("Error fetching user data:", userError)
  }

  return <ApplicationsContent user={user} userData={userData} />
}
