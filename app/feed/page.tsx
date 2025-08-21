"use client"
import { useState, useEffect } from "react"
import { Composer } from "@/components/feed/composer"
import { PostCard } from "@/components/feed/post-card"
import { SuggestPeoplePanel } from "@/components/feed/suggest-people-panel"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, TrendingUp, Clock } from "lucide-react"
import type { Post } from "@/lib/types/feed"

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState<"top" | "recent">("top")
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const fetchFeed = async (cursor?: string, sort: "top" | "recent" = "top") => {
    try {
      const params = new URLSearchParams({ sort })
      if (cursor) params.append("cursor", cursor)

      const response = await fetch(`/api/feed/posts?${params}`, {
        credentials: "include",
      })

      if (!response.ok) throw new Error("Failed to fetch feed")

      const data: { items: Post[]; nextCursor: string | null } = await response.json()

      if (cursor) {
        setPosts((prev) => [...prev, ...data.items])
      } else {
        setPosts(data.items)
      }

      setNextCursor(data.nextCursor || null)
    } catch (error) {
      console.error("Feed fetch error:", error)
      // Show demo data on error
      setPosts([
        {
          id: "demo-1",
          author: {
            id: "demo-user",
            name: "Demo User",
            avatar: null,
            title: "Software Engineer",
            verified: false,
          },
          createdAt: new Date().toISOString(),
          visibility: "public",
          text: "Welcome to Lucky Level! This is a demo post showing the new LinkedIn-style feed functionality with enhanced interactions and professional networking features.",
          media: [],
          stats: { likes: 12, comments: 3, shares: 1, views: 45 },
          viewer: { liked: false, mutedAuthor: false, followingAuthor: false },
          tags: ["welcome", "networking"],
        },
      ])
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  useEffect(() => {
    fetchFeed(undefined, sortBy)
  }, [sortBy])

  const handleLoadMore = () => {
    if (nextCursor && !loadingMore) {
      setLoadingMore(true)
      fetchFeed(nextCursor, sortBy)
    }
  }

  const handlePostCreated = (newPost: Post) => {
    setPosts((prev) => [newPost, ...prev])
  }

  const handlePostUpdate = (postId: string, updates: Partial<Post>) => {
    setPosts((prev) => prev.map((post) => (post.id === postId ? { ...post, ...updates } : post)))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full" />
                      <div className="space-y-2">
                        <div className="w-32 h-4 bg-gray-200 rounded" />
                        <div className="w-20 h-3 bg-gray-200 rounded" />
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="w-full h-4 bg-gray-200 rounded" />
                      <div className="w-3/4 h-4 bg-gray-200 rounded" />
                    </div>
                    <div className="flex gap-4">
                      <div className="w-16 h-8 bg-gray-200 rounded" />
                      <div className="w-16 h-8 bg-gray-200 rounded" />
                      <div className="w-16 h-8 bg-gray-200 rounded" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="hidden lg:block">
              <Card className="animate-pulse">
                <CardContent className="p-6">
                  <div className="w-32 h-6 bg-gray-200 rounded mb-4" />
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full" />
                      <div className="flex-1">
                        <div className="w-24 h-4 bg-gray-200 rounded mb-1" />
                        <div className="w-16 h-3 bg-gray-200 rounded" />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Home</h1>
              <Tabs value={sortBy} onValueChange={(value) => setSortBy(value as "top" | "recent")}>
                <TabsList>
                  <TabsTrigger value="top" className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Top
                  </TabsTrigger>
                  <TabsTrigger value="recent" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Recent
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <Composer onPostCreated={handlePostCreated} />

            <div className="space-y-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} onUpdate={(updates) => handlePostUpdate(post.id, updates)} />
              ))}

              {posts.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="text-gray-400 mb-4">
                      <Users className="w-12 h-12 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No posts yet</h3>
                    <p className="text-gray-600">Be the first to share something with your network!</p>
                  </CardContent>
                </Card>
              )}

              {nextCursor && (
                <div className="text-center">
                  <Button onClick={handleLoadMore} disabled={loadingMore} variant="outline">
                    {loadingMore ? "Loading..." : "Load More Posts"}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="hidden lg:block space-y-6">
            <SuggestPeoplePanel />
          </div>
        </div>
      </div>
    </div>
  )
}
