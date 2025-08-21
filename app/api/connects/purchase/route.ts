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

    const { qty, method } = await request.json()

    // Validate input
    if (!qty || qty < 1 || qty > 1000) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 })
    }

    if (!["fiat_transak", "crypto"].includes(method)) {
      return NextResponse.json({ error: "Invalid payment method" }, { status: 400 })
    }

    const pricePerConnect = Number(process.env.CONNECTS_PRICE_USD) || 0.5
    const totalFiat = qty * pricePerConnect

    // Get real-time crypto prices from external API
    let totalCrypto = 0
    if (method === "crypto") {
      try {
        const priceResponse = await fetch(
          "https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd",
        )
        const priceData = await priceResponse.json()
        const ethPrice = priceData.ethereum?.usd || 2000
        totalCrypto = totalFiat / ethPrice
      } catch (error) {
        console.error("Failed to fetch ETH price:", error)
        totalCrypto = totalFiat / 2000 // Fallback price
      }
    }

    // Create payment intent
    const { data: paymentIntent, error } = await supabase
      .from("payment_intents")
      .insert({
        user_id: user.id,
        purpose: "connects",
        method,
        amount_fiat: method === "fiat_transak" ? totalFiat : null,
        fiat_ccy: method === "fiat_transak" ? "USD" : null,
        amount_crypto: method === "crypto" ? totalCrypto : null,
        crypto_ccy: method === "crypto" ? "ETH" : null,
        expires_at: new Date(Date.now() + (method === "crypto" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000)),
        idempotency_key: crypto.randomUUID(),
        metadata_json: { qty, price_per_connect: pricePerConnect },
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating payment intent:", error)
      return NextResponse.json({ error: "Failed to create payment intent" }, { status: 500 })
    }

    if (method === "fiat_transak") {
      const transakApiKey = process.env.NEXT_PUBLIC_TRANSAK_API_KEY
      const transakApiSecret = process.env.TRANSAK_API_SECRET

      if (!transakApiKey || !transakApiSecret) {
        return NextResponse.json({ error: "Payment service not configured" }, { status: 500 })
      }

      // Return Transak widget configuration
      return NextResponse.json({
        payment_intent_id: paymentIntent.id,
        transak_config: {
          apiKey: transakApiKey,
          apiSecret: transakApiSecret,
          environment: process.env.TRANSAK_ENVIRONMENT || "STAGING",
          defaultCryptoCurrency: "USDC",
          defaultFiatAmount: totalFiat,
          fiatCurrency: "USD",
          email: user.email,
          redirectURL: `${process.env.NEXT_PUBLIC_APP_URL}/finance/status?intent=${paymentIntent.id}`,
          hostURL: process.env.NEXT_PUBLIC_APP_URL,
          widgetHeight: "625px",
          widgetWidth: "500px",
        },
      })
    } else {
      const depositAddress = await generateDepositAddress(user.id, paymentIntent.id)

      return NextResponse.json({
        payment_intent_id: paymentIntent.id,
        deposit_address: depositAddress,
        amount: totalCrypto,
        currency: "ETH",
        network: "ethereum",
        qr_code: `ethereum:${depositAddress}?value=${totalCrypto}`,
        expires_at: paymentIntent.expires_at,
      })
    }
  } catch (error) {
    console.error("Error in connects purchase:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function generateDepositAddress(userId: string, paymentIntentId: string): Promise<string> {
  // In production, this would integrate with a wallet service like BitGo, Fireblocks, or similar
  // For now, generate a deterministic address based on user and payment intent
  const crypto = await import("crypto")
  const hash = crypto
    .createHash("sha256")
    .update(`${userId}-${paymentIntentId}-${process.env.WALLET_SEED || "default-seed"}`)
    .digest("hex")

  // Generate Ethereum-style address from hash
  return `0x${hash.slice(0, 40)}`
}
