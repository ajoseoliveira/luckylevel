import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"

export async function GET() {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 })

  const { data: posts, error } = await supabase
    .from("posts")
    .select(`
      id,
      text,
      link_url,
      created_at,
      user_id,
      profiles!inner (
        id,
        full_name,
        avatar_url,
        is_premium,
        title
      )
    `)
    .order("created_at", { ascending: false })
    .limit(20)

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  const transformedPosts =
    posts?.map((post) => ({
      ...post,
      content: post.text, // Map text to content for frontend compatibility
      users: {
        id: post.profiles.id,
        full_name: post.profiles.full_name,
        avatar_url: post.profiles.avatar_url,
        is_premium: post.profiles.is_premium,
        title: post.profiles.title,
      },
      user_liked: false, // TODO: Add user likes check
      likes_count: 0, // TODO: Add likes count
      comments_count: 0, // TODO: Add comments count
      profiles: undefined, // Remove profiles to avoid confusion
    })) || []

  return NextResponse.json({ posts: transformedPosts })
}

export async function POST(req: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 })

  const postData = await req.json()

  const { error } = await supabase.from("posts").insert({
    user_id: user.id,
    text: postData.content,
    link_url: postData.link_url || null,
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true }, { status: 201 })
}
