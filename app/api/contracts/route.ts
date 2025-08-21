"use client"

import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { proposal_id, total_amount, currency, milestones, status } = body

    // Create contract
    const { data: contract, error: contractError } = await supabase
      .from("contracts")
      .insert({
        proposal_id,
        total_amount,
        currency,
        status: status || "active",
        created_by: user.id,
      })
      .select()
      .single()

    if (contractError) {
      return NextResponse.json({ error: contractError.message }, { status: 500 })
    }

    // Create milestones
    const milestonesWithContractId = milestones.map((milestone: any) => ({
      ...milestone,
      contract_id: contract.id,
    }))

    const { error: milestonesError } = await supabase.from("contract_milestones").insert(milestonesWithContractId)

    if (milestonesError) {
      return NextResponse.json({ error: milestonesError.message }, { status: 500 })
    }

    return NextResponse.json({ contract }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: contracts, error } = await supabase
      .from("contracts")
      .select(`
        *,
        contract_milestones(*),
        proposals(
          job_applications(
            job_posts(title, description, company_name),
            users!job_applications_applicant_id_fkey(full_name, avatar_url, email)
          ),
          from_user:users!proposals_from_user_id_fkey(full_name, avatar_url, email),
          to_user:users!proposals_to_user_id_fkey(full_name, avatar_url, email)
        )
      `)
      .or(`created_by.eq.${user.id},proposals.from_user_id.eq.${user.id},proposals.to_user_id.eq.${user.id}`)
      .order("created_at", { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ contracts })
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
