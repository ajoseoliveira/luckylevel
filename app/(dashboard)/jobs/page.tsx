import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { JobsContent } from "@/components/jobs-content"

export default async function JobsPage() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: userData } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()

  return <JobsContent user={user} userData={userData} />
}
