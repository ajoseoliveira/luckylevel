import { createClient as createSupabaseClient } from "@supabase/supabase-js"

export const createClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    console.warn("Supabase environment variables not found, using fallback configuration")
    return createSupabaseClient("https://placeholder.supabase.co", "placeholder-key")
  }

  return createSupabaseClient(url, key)
}

let clientInstance: ReturnType<typeof createClient> | null = null

export const supabase = () => {
  if (!clientInstance) {
    clientInstance = createClient()
  }
  return clientInstance
}

export default supabase()
