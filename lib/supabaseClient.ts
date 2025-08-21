import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import { validateEnv } from "./env"

export function createClient() {
  // Valida ENV primeiro - falha se não estiver configurado
  validateEnv()

  return createClientComponentClient()
}
