import { supabase } from "@/lib/supabase/client"

export async function toggleSave(postId: string, saved: boolean) {
  return saved
    ? supabase.from("saved_posts").delete().match({ post_id: postId })
    : supabase.from("saved_posts").insert({ post_id: postId })
}

export async function hidePost(postId: string) {
  return supabase.from("hidden_posts").insert({ post_id: postId })
}

export async function reportPost(postId: string, reason: string) {
  return supabase.from("post_reports").insert({ post_id: postId, reason })
}
