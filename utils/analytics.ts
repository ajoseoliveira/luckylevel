import { supabase } from "@/lib/supabase/client"

export async function track(name: string, payload: Record<string, any> = {}) {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return
  await supabase.from("ui_events").insert({ user_id: user.id, name, payload })
}
