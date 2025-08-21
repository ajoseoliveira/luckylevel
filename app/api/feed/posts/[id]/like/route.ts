import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const postId = params.id

    const { data: existingLike } = await supabase
      .from("feed_post_likes")
      .select("id")
      .eq("post_id", postId)
      .eq("user_id", user.id)
      .single()

    if (existingLike) {
      // Unlike the post
      const { error: deleteError } = await supabase
        .from("feed_post_likes")
        .delete()
        .eq("post_id", postId)
        .eq("user_id", user.id)

      if (deleteError) {
        console.error("Error unliking post:", deleteError)
        return NextResponse.json({ error: "Failed to unlike post" }, { status: 500 })
      }

      return NextResponse.json({ success: true, liked: false })
    } else {
      // Like the post
      const { error: insertError } = await supabase.from("feed_post_likes").insert({
        post_id: postId,
        user_id: user.id,
      })

      if (insertError) {
        console.error("Error liking post:", insertError)
        return NextResponse.json({ error: "Failed to like post" }, { status: 500 })
      }

      return NextResponse.json({ success: true, liked: true })
    }
  } catch (error) {
    console.error("Error in like endpoint:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const postId = params.id

    const [{ count: likesCount }, { data: userLike }] = await Promise.all([
      supabase.from("feed_post_likes").select("*", { count: "exact", head: true }).eq("post_id", postId),
      supabase.from("feed_post_likes").select("id").eq("post_id", postId).eq("user_id", user.id).single(),
    ])

    return NextResponse.json({
      likes_count: likesCount || 0,
      user_liked: !!userLike,
    })
  } catch (error) {
    console.error("Error getting like status:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
