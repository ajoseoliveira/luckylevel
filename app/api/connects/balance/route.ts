import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get user's connects balance
    const { data: balance, error: balanceError } = await supabase
      .from("connects_balance")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (balanceError && balanceError.code !== "PGRST116") {
      console.error("Error fetching balance:", balanceError)
      return NextResponse.json({ error: "Failed to fetch balance" }, { status: 500 })
    }

    // If no balance record exists, create one with default values
    if (!balance) {
      const { data: newBalance, error: createError } = await supabase
        .from("connects_balance")
        .insert({
          user_id: user.id,
          balance: 5, // Default FREE plan connects
          carry_cap: 10,
          renew_day: new Date().getDate(),
        })
        .select()
        .single()

      if (createError) {
        console.error("Error creating balance:", createError)
        return NextResponse.json({ error: "Failed to create balance" }, { status: 500 })
      }

      return NextResponse.json(newBalance)
    }

    // Calculate days until renewal
    const today = new Date()
    const renewDate = new Date(today.getFullYear(), today.getMonth(), balance.renew_day)
    if (renewDate < today) {
      renewDate.setMonth(renewDate.getMonth() + 1)
    }
    const daysUntilRenewal = Math.ceil((renewDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    return NextResponse.json({
      ...balance,
      days_until_renewal: daysUntilRenewal,
      renewal_date: renewDate.toISOString(),
    })
  } catch (error) {
    console.error("Error in connects balance:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
