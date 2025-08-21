import { supabase } from "@/lib/supabase/client"
import { uploadPostMedia } from "../utils/uploadPostMedia"

export async function createPost({
  text,
  linkUrl,
  files,
}: {
  text: string
  linkUrl?: string | null
  files?: File[]
}) {
  const media = files && files.length ? await uploadPostMedia(files) : []
  const { data: post, error } = await supabase
    .from("posts")
    .insert({ text, link_url: linkUrl ?? null })
    .select("id")
    .single()
  if (error) throw error
  if (media.length) {
    const rows = media.map((m) => ({ post_id: post.id, kind: m.kind, url: m.url }))
    const { error: mErr } = await supabase.from("post_media").insert(rows)
    if (mErr) throw mErr
  }
  return post.id
}
