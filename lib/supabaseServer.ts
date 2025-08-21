import { createRouteHandlerClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import { validateServerEnv } from "./env"

export function createServerClient() {
  // Valida ENV primeiro - falha se não estiver configurado
  validateServerEnv()

  return createRouteHandlerClient({
    cookies: () => cookies(),
  })
}
