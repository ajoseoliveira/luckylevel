import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { handleTransakWebhook, type TransakWebhookData } from "@/lib/web3/transak"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const webhookData: TransakWebhookData = await request.json()

    // Verify webhook signature (in production, verify with Transak secret)
    const signature = request.headers.get("x-transak-signature")
    if (!signature) {
      return NextResponse.json({ error: "Missing signature" }, { status: 401 })
    }

    // Process webhook data
    const { jobId, paymentType, success } = handleTransakWebhook(webhookData)

    // Update payment intent status
    const { error: updateError } = await supabase
      .from("payment_intents")
      .update({
        state: success ? "completed" : "failed",
        updated_at: new Date().toISOString(),
      })
      .eq("idempotency_key", webhookData.webhookData.partnerOrderId)

    if (updateError) {
      console.error("Error updating payment intent:", updateError)
    }

    // Create Transak order record
    const { error: orderError } = await supabase.from("transak_orders").insert({
      transak_order_id: webhookData.webhookData.id,
      payment_intent_id: webhookData.webhookData.partnerOrderId,
      state: webhookData.webhookData.status.toLowerCase(),
      raw_payload_json: webhookData,
    })

    if (orderError) {
      console.error("Error creating Transak order:", orderError)
    }

    // If this is a job payment, update escrow or contract
    if (jobId && success) {
      if (paymentType === "escrow") {
        await supabase
          .from("escrows")
          .update({
            state: "funded",
            updated_at: new Date().toISOString(),
          })
          .eq("job_id", jobId)
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Webhook processing error:", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}
