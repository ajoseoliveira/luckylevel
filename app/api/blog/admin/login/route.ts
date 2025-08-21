import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json({ error: "Username and password are required" }, { status: 400 })
    }

    const supabase = createClient()

    const { data: admin, error } = await supabase
      .from("blog_admins")
      .select("*")
      .eq("username", username)
      .eq("is_active", true)
      .single()

    if (error || !admin) {
      return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
    }

    const isValidPassword = await bcrypt.compare(password, admin.password_hash)

    if (!isValidPassword) {
      return NextResponse.json({ error: "Credenciais inválidas" }, { status: 401 })
    }

    const jwtSecret = process.env.JWT_SECRET
    if (!jwtSecret) {
      console.error("JWT_SECRET environment variable is not configured")
      return NextResponse.json({ error: "Authentication service not configured" }, { status: 500 })
    }

    const token = jwt.sign(
      {
        adminId: admin.id,
        username: admin.username,
        email: admin.email,
      },
      jwtSecret,
      { expiresIn: "24h" },
    )

    // Update last login timestamp
    await supabase.from("blog_admins").update({ updated_at: new Date().toISOString() }).eq("id", admin.id)

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
        full_name: admin.full_name,
      },
    })
  } catch (error) {
    console.error("Blog admin login error:", error)
    return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 })
  }
}
