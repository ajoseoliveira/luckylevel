import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { EscrowService } from "@/lib/web3/escrow"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { chainId, amount, tokenAddress, receiver, description } = body

    if (!chainId || !amount || !tokenAddress || !receiver) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, kyc_level, plan")
      .eq("user_id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const escrowService = new EscrowService(chainId)
    const transaction = await escrowService.createEscrow({
      amount,
      tokenAddress,
      receiver,
      description,
    })

    const { data: savedTransaction, error: dbError } = await supabase
      .from("escrow_transactions")
      .insert({
        id: transaction.id,
        profile_id: profile.id,
        chain_id: chainId,
        token_address: tokenAddress,
        amount: transaction.amount,
        receiver_address: receiver,
        description,
        status: "pending",
      })
      .select()
      .single()

    if (dbError) {
      return NextResponse.json({ error: "Failed to save transaction" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      transaction: savedTransaction,
    })
  } catch (error) {
    console.error("Escrow creation error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
