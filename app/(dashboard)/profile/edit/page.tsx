import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import ProfileEditForm from "@/components/profile-edit-form"

export default async function ProfileEditPage() {
  const supabase = createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: userData } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()

  return (
    <div className="p-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold mb-6">Edit Profile</h1>
        <ProfileEditForm user={user} userData={userData} />
      </div>
    </div>
  )
}
