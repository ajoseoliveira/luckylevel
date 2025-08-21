"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

export default function DbHealthBadge() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const supabase = createClient()

        // Try to make a simple query to test connection
        const { error } = await supabase.from("users").select("count", { count: "exact", head: true })

        if (error) {
          console.warn("Supabase connection test failed:", error.message)
          setIsConnected(false)
        } else {
          setIsConnected(true)
        }
      } catch (error) {
        console.warn("Supabase connection error:", error)
        setIsConnected(false)
      } finally {
        setIsLoading(false)
      }
    }

    checkConnection()

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <Badge variant="secondary" className="text-xs">
        Supabase: Verificando...
      </Badge>
    )
  }

  return (
    <Badge
      variant={isConnected ? "default" : "destructive"}
      className={`text-xs ${isConnected ? "bg-green-600 hover:bg-green-700" : ""}`}
    >
      Supabase: {isConnected ? "Conectado" : "Indisponível"}
    </Badge>
  )
}
