import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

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

    const { plan, paymentMethod, transactionHash, billingCycle } = await request.json()

    if (!plan || !["professional", "enterprise"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 })
    }

    const planPricing = {
      professional: { monthly: 29, yearly: 290 },
      enterprise: { monthly: 99, yearly: 990 },
    }

    const amount = planPricing[plan as keyof typeof planPricing][billingCycle as keyof typeof planPricing.professional]

    const { data: upgrade, error: upgradeError } = await supabase
      .from("plan_upgrades")
      .insert({
        user_id: user.id,
        plan: plan,
        billing_cycle: billingCycle,
        amount: amount,
        payment_method: paymentMethod,
        transaction_hash: transactionHash,
        status: "completed",
      })
      .select()
      .single()

    if (upgradeError) {
      return NextResponse.json({ error: "Failed to create upgrade record" }, { status: 500 })
    }

    const planStartDate = new Date()
    const planEndDate = new Date()
    if (billingCycle === "yearly") {
      planEndDate.setFullYear(planEndDate.getFullYear() + 1)
    } else {
      planEndDate.setMonth(planEndDate.getMonth() + 1)
    }

    const { error: updateError } = await supabase
      .from("users")
      .update({
        plan: plan,
        plan_started_at: planStartDate.toISOString(),
        plan_expires_at: planEndDate.toISOString(),
        is_premium: true,
      })
      .eq("id", user.id)

    if (updateError) {
      return NextResponse.json({ error: "Failed to update user plan" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      upgrade,
      message: `Successfully upgraded to ${plan} plan`,
    })
  } catch (error) {
    console.error("Plan upgrade error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
