import { supabase } from "@/lib/supabase/client"

export async function uploadPostMedia(files: File[]) {
  const results: { kind: "image" | "video"; url: string; width?: number; height?: number; alt?: string }[] = []
  for (const f of files) {
    const ext = f.name.split(".").pop() || "bin"
    const path = `${crypto.randomUUID()}.${ext}`
    const { data, error } = await supabase.storage.from("posts").upload(path, f, { upsert: false })
    if (error) throw error
    const { data: pub } = supabase.storage.from("posts").getPublicUrl(data.path)
    results.push({ kind: f.type.startsWith("video") ? "video" : "image", url: pub.publicUrl })
  }
  return results
}
