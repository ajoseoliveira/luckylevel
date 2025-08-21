import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status, response_message, counter_offer } = body

    // Verify user is the recipient of this proposal
    const { data: proposal } = await supabase.from("proposals").select("to_user_id").eq("id", params.id).single()

    if (!proposal || proposal.to_user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (response_message) {
      updateData.response_message = response_message
    }

    if (counter_offer) {
      updateData.counter_offer = counter_offer
    }

    const { data: updatedProposal, error } = await supabase
      .from("proposals")
      .update(updateData)
      .eq("id", params.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ proposal: updatedProposal })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
