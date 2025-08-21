"use client"

import { useState, useEffect } from "react"
import SkillsManagement from "@/components/skills-management"
import { AuthGuard } from "@/components/auth-guard"
import { createClient } from "@/lib/supabase/client"

export default function SkillsPage() {
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      setUserId(user?.id || null)
      setLoading(false)
    }
    getUser()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <AuthGuard requireAuth={true}>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-foreground">Skills Management</h1>
              <p className="text-muted-foreground mt-2">Manage your professional skills and expertise levels</p>
            </div>

            {userId && <SkillsManagement userId={userId} />}
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
