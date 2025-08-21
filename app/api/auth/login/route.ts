import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { withRateLimit, authRateLimiter } from "@/lib/security/rate-limiter"
import { validateRequest } from "@/lib/security/input-validator"

export async function POST(request: NextRequest) {
  return withRateLimit(request, authRateLimiter, async () => {
    try {
      const body = await request.json()

      // Validate and sanitize input
      const validatedData = validateRequest(body, {
        email: { required: true, type: "email", sanitize: true },
        password: { required: true, type: "string", minLength: 6, maxLength: 128 },
      })

      const supabase = createClient()

      const { data, error } = await supabase.auth.signInWithPassword({
        email: validatedData.email,
        password: validatedData.password,
      })

      if (error) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
      }

      return NextResponse.json({
        success: true,
        user: data.user,
        session: data.session,
      })
    } catch (error) {
      console.error("Login error:", error)
      return NextResponse.json({ error: "Authentication failed" }, { status: 400 })
    }
  })
}
