"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { UserPlus, X } from "lucide-react"
import type { SuggestedUser } from "@/lib/types/feed"

export function SuggestPeoplePanel() {
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [followingUsers, setFollowingUsers] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchSuggestions()
  }, [])

  const fetchSuggestions = async () => {
    try {
      const response = await fetch("/api/suggestions/people", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.items || [])
      } else {
        // Show demo suggestions on error
        setSuggestions([
          {
            id: "demo-1",
            name: "Alex Johnson",
            avatar: null,
            title: "Senior Developer at TechCorp",
            mutualConnections: 5,
            reason: "Works at TechCorp",
          },
          {
            id: "demo-2",
            name: "Sarah Chen",
            avatar: null,
            title: "Product Designer",
            mutualConnections: 3,
            reason: "Mutual connections",
          },
          {
            id: "demo-3",
            name: "Mike Rodriguez",
            avatar: null,
            title: "Engineering Manager",
            mutualConnections: 8,
            reason: "Similar interests",
          },
        ])
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleFollow = async (userId: string) => {
    if (followingUsers.has(userId)) return

    setFollowingUsers((prev) => new Set(prev).add(userId))

    try {
      const response = await fetch(`/api/users/${userId}/follow`, {
        method: "POST",
        credentials: "include",
      })

      if (!response.ok) {
        // Revert on error
        setFollowingUsers((prev) => {
          const newSet = new Set(prev)
          newSet.delete(userId)
          return newSet
        })
      }
    } catch (error) {
      console.error("Follow error:", error)
      // Revert on error
      setFollowingUsers((prev) => {
        const newSet = new Set(prev)
        newSet.delete(userId)
        return newSet
      })
    }
  }

  const handleDismiss = (userId: string) => {
    setSuggestions((prev) => prev.filter((user) => user.id !== userId))
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">People you may know</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="w-12 h-12 bg-gray-200 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="w-24 h-4 bg-gray-200 rounded" />
                <div className="w-32 h-3 bg-gray-200 rounded" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (suggestions.length === 0) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">People you may know</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.map((user) => (
          <div key={user.id} className="flex items-start gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={user.avatar || undefined} />
              <AvatarFallback>
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div className="min-w-0 flex-1">
                  <h4 className="font-medium text-sm text-gray-900 truncate">{user.name}</h4>
                  {user.title && <p className="text-xs text-gray-600 truncate mt-1">{user.title}</p>}

                  {user.mutualConnections && user.mutualConnections > 0 && (
                    <p className="text-xs text-gray-500 mt-1">
                      {user.mutualConnections} mutual connection{user.mutualConnections !== 1 ? "s" : ""}
                    </p>
                  )}

                  {user.reason && (
                    <Badge variant="outline" className="text-xs mt-2">
                      {user.reason}
                    </Badge>
                  )}
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDismiss(user.id)}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  onClick={() => handleFollow(user.id)}
                  disabled={followingUsers.has(user.id)}
                  className="flex-1 h-8 text-xs"
                >
                  <UserPlus className="w-3 h-3 mr-1" />
                  {followingUsers.has(user.id) ? "Following" : "Follow"}
                </Button>
              </div>
            </div>
          </div>
        ))}

        <Button variant="ghost" className="w-full text-sm text-blue-600 hover:text-blue-700">
          See all suggestions
        </Button>
      </CardContent>
    </Card>
  )
}
