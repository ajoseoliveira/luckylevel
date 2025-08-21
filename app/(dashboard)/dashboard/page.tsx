import { createClient } from "@/lib/supabase/server"
import DashboardContent from "@/components/dashboard-content"

export default async function DashboardPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Get user data
  const { data: userData } = await supabase
    .from("users")
    .select("full_name, avatar_url, is_premium")
    .eq("id", user.id)
    .single()

  return <DashboardContent user={user} userData={userData} />
}
