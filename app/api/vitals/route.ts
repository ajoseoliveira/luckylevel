import { NextResponse } from "next/server"
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const supabase = createRouteHandlerClient({ cookies })
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      await supabase.from("ui_events").insert({
        user_id: user.id,
        name: "web_vital",
        payload: body,
      })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Web vitals error:", error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
