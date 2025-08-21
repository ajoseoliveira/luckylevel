import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { proposal_id, payment_method } = await request.json()

    // Get proposal details
    const { data: proposal, error: proposalError } = await supabase
      .from("proposals")
      .select(`
        *,
        job_posts!inner(*),
        users!proposals_dev_id_fkey(*)
      `)
      .eq("id", proposal_id)
      .single()

    if (proposalError || !proposal) {
      return NextResponse.json({ error: "Proposal not found" }, { status: 404 })
    }

    // Verify user is the studio owner of the job
    if (proposal.job_posts.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
    }

    // Create escrow
    const { data: escrow, error: escrowError } = await supabase
      .from("escrows")
      .insert({
        job_id: proposal.job_id,
        proposal_id: proposal.id,
        studio_id: user.id,
        dev_id: proposal.dev_id,
        amount: proposal.price,
        token_ccy: "USDC",
        network: "polygon",
        state: "FUNDING_PENDING",
      })
      .select()
      .single()

    if (escrowError) {
      console.error("Error creating escrow:", escrowError)
      return NextResponse.json({ error: "Failed to create escrow" }, { status: 500 })
    }

    // Create payment intent for funding
    const { data: paymentIntent, error: intentError } = await supabase
      .from("payment_intents")
      .insert({
        user_id: user.id,
        purpose: "escrow_fund",
        method: payment_method,
        amount_fiat: payment_method === "fiat_transak" ? proposal.price : null,
        fiat_ccy: payment_method === "fiat_transak" ? "USD" : null,
        amount_crypto: payment_method === "crypto" ? proposal.price : null,
        crypto_ccy: payment_method === "crypto" ? "USDC" : null,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        idempotency_key: crypto.randomUUID(),
        metadata_json: { escrow_id: escrow.id },
      })
      .select()
      .single()

    if (intentError) {
      console.error("Error creating payment intent:", intentError)
      return NextResponse.json({ error: "Failed to create payment intent" }, { status: 500 })
    }

    // Log escrow event
    await supabase.from("escrow_events").insert({
      escrow_id: escrow.id,
      type: "funding_pending",
      by_user: user.id,
      data_json: { payment_intent_id: paymentIntent.id, method: payment_method },
    })

    // Update proposal status
    await supabase.from("proposals").update({ state: "approved" }).eq("id", proposal_id)

    return NextResponse.json({
      escrow,
      payment_intent: paymentIntent,
      funding_method: payment_method,
    })
  } catch (error) {
    console.error("Error creating escrow:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
