"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ImageIcon, Video, Link, BarChart3, Globe, Users } from "lucide-react"
import type { Post } from "@/lib/types/feed"

interface ComposerProps {
  onPostCreated: (post: Post) => void
}

export function Composer({ onPostCreated }: ComposerProps) {
  const [text, setText] = useState("")
  const [visibility, setVisibility] = useState<"public" | "connections">("public")
  const [isPosting, setIsPosting] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim() || isPosting) return

    setIsPosting(true)
    try {
      const response = await fetch("/api/feed/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          text: text.trim(),
          visibility,
          type: "text",
        }),
      })

      if (!response.ok) throw new Error("Failed to create post")

      // Optimistic update
      const newPost: Post = {
        id: `temp-${Date.now()}`,
        author: {
          id: "current-user",
          name: "You",
          avatar: null,
          title: "Professional",
        },
        createdAt: new Date().toISOString(),
        visibility,
        text: text.trim(),
        media: [],
        stats: { likes: 0, comments: 0, shares: 0, views: 0 },
        viewer: { liked: false, mutedAuthor: false, followingAuthor: false },
        tags: extractHashtags(text),
      }

      onPostCreated(newPost)
      setText("")
    } catch (error) {
      console.error("Failed to create post:", error)
    } finally {
      setIsPosting(false)
    }
  }

  const extractHashtags = (text: string): string[] => {
    const hashtags = text.match(/#\w+/g)
    return hashtags ? hashtags.map((tag) => tag.slice(1)) : []
  }

  const handleMediaClick = (type: "image" | "video") => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = type === "image" ? "image/*" : "video/*"
      fileInputRef.current.click()
    }
  }

  return (
    <Card>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* User Avatar + Text Input */}
          <div className="flex gap-3">
            <Avatar className="w-12 h-12">
              <AvatarFallback>You</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What do you want to talk about?"
                className="min-h-[100px] border-none shadow-none resize-none text-lg placeholder:text-gray-500 focus-visible:ring-0"
                maxLength={3000}
              />
              <div className="text-right text-sm text-gray-400 mt-1">{text.length}/3000</div>
            </div>
          </div>

          {/* Media Actions */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleMediaClick("image")}
                className="text-gray-600 hover:text-blue-600"
              >
                <ImageIcon className="w-5 h-5 mr-2" />
                Photo
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => handleMediaClick("video")}
                className="text-gray-600 hover:text-blue-600"
              >
                <Video className="w-5 h-5 mr-2" />
                Video
              </Button>
              <Button type="button" variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                <Link className="w-5 h-5 mr-2" />
                Link
              </Button>
              <Button type="button" variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                <BarChart3 className="w-5 h-5 mr-2" />
                Poll
              </Button>
            </div>

            <div className="flex items-center gap-3">
              {/* Audience Selector */}
              <Select value={visibility} onValueChange={(value: "public" | "connections") => setVisibility(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      Public
                    </div>
                  </SelectItem>
                  <SelectItem value="connections">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Connections
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>

              <Button type="submit" disabled={!text.trim() || isPosting} className="px-6">
                {isPosting ? "Posting..." : "Post"}
              </Button>
            </div>
          </div>
        </form>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            // Handle file upload
            console.log("File selected:", e.target.files?.[0])
          }}
        />
      </CardContent>
    </Card>
  )
}
