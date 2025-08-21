"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Heart, MessageCircle, Share2, Send, MoreHorizontal, Bookmark, EyeOff, Flag, UserMinus } from "lucide-react"
import { CommentsThread } from "./comments-thread"
import type { Post } from "@/lib/types/feed"

interface PostCardProps {
  post: Post
  onUpdate: (updates: Partial<Post>) => void
}

export function PostCard({ post, onUpdate }: PostCardProps) {
  const [showComments, setShowComments] = useState(false)
  const [isLiking, setIsLiking] = useState(false)

  const handleLike = async () => {
    if (isLiking) return

    setIsLiking(true)
    const wasLiked = post.viewer.liked

    // Optimistic update
    onUpdate({
      viewer: { ...post.viewer, liked: !wasLiked },
      stats: {
        ...post.stats,
        likes: wasLiked ? post.stats.likes - 1 : post.stats.likes + 1,
      },
    })

    try {
      const response = await fetch(`/api/feed/posts/${post.id}/like`, {
        method: wasLiked ? "DELETE" : "POST",
        credentials: "include",
      })

      if (!response.ok) {
        // Revert on error
        onUpdate({
          viewer: { ...post.viewer, liked: wasLiked },
          stats: { ...post.stats, likes: post.stats.likes },
        })
      }
    } catch (error) {
      console.error("Like error:", error)
      // Revert on error
      onUpdate({
        viewer: { ...post.viewer, liked: wasLiked },
        stats: { ...post.stats, likes: post.stats.likes },
      })
    } finally {
      setIsLiking(false)
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.author.name}`,
        text: post.text,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "now"
    if (diffInHours < 24) return `${diffInHours}h`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d`
    return date.toLocaleDateString()
  }

  const renderText = (text: string) => {
    const parts = text.split(/(\s+)/)
    return parts.map((part, index) => {
      if (part.startsWith("#")) {
        return (
          <span key={index} className="text-blue-600 hover:underline cursor-pointer">
            {part}
          </span>
        )
      }
      if (part.startsWith("@")) {
        return (
          <span key={index} className="text-blue-600 hover:underline cursor-pointer">
            {part}
          </span>
        )
      }
      return part
    })
  }

  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardContent className="p-6">
        {/* Post Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={post.author.avatar || undefined} />
              <AvatarFallback>
                {post.author.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer">{post.author.name}</h3>
                {post.author.verified && (
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                    ✓
                  </Badge>
                )}
              </div>
              {post.author.title && <p className="text-sm text-gray-600">{post.author.title}</p>}
              <p className="text-xs text-gray-500">{formatTimeAgo(post.createdAt)}</p>
            </div>
          </div>

          {/* Post Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Bookmark className="w-4 h-4 mr-2" />
                Save post
              </DropdownMenuItem>
              <DropdownMenuItem>
                <EyeOff className="w-4 h-4 mr-2" />
                Hide post
              </DropdownMenuItem>
              <DropdownMenuItem>
                <UserMinus className="w-4 h-4 mr-2" />
                Unfollow {post.author.name}
              </DropdownMenuItem>
              <DropdownMenuItem className="text-red-600">
                <Flag className="w-4 h-4 mr-2" />
                Report post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Post Content */}
        <div className="mb-4">
          <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{renderText(post.text)}</p>

          {/* Media */}
          {post.media && post.media.length > 0 && (
            <div className="mt-4 grid gap-2">
              {post.media.map((media, index) => (
                <div key={index} className="rounded-lg overflow-hidden">
                  {media.type === "image" ? (
                    <img
                      src={media.url || "/placeholder.svg"}
                      alt={media.alt || ""}
                      className="w-full h-auto max-h-96 object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={media.url}
                      className="w-full h-auto max-h-96 object-cover"
                      controls
                      preload="metadata"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Link Preview */}
          {post.linkPreview && (
            <div className="mt-4 border rounded-lg overflow-hidden hover:shadow-sm transition-shadow cursor-pointer">
              {post.linkPreview.image && (
                <img src={post.linkPreview.image || "/placeholder.svg"} alt="" className="w-full h-48 object-cover" />
              )}
              <div className="p-4">
                <p className="text-sm text-gray-500 mb-1">{post.linkPreview.domain}</p>
                <h4 className="font-medium text-gray-900 mb-2">{post.linkPreview.title}</h4>
                {post.linkPreview.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">{post.linkPreview.description}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Post Stats */}
        {(post.stats.likes > 0 || post.stats.comments > 0) && (
          <div className="flex items-center justify-between py-2 mb-3 text-sm text-gray-600 border-b">
            <div className="flex items-center gap-4">
              {post.stats.likes > 0 && (
                <span>
                  {post.stats.likes} like{post.stats.likes !== 1 ? "s" : ""}
                </span>
              )}
              {post.stats.comments > 0 && (
                <button onClick={() => setShowComments(!showComments)} className="hover:underline">
                  {post.stats.comments} comment{post.stats.comments !== 1 ? "s" : ""}
                </button>
              )}
            </div>
            {post.stats.views && <span>{post.stats.views} views</span>}
          </div>
        )}

        {/* Post Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              disabled={isLiking}
              className={`flex items-center gap-2 px-4 py-2 ${
                post.viewer.liked ? "text-red-600 hover:text-red-700" : "text-gray-600 hover:text-red-600"
              }`}
            >
              <Heart className={`w-5 h-5 ${post.viewer.liked ? "fill-current" : ""}`} />
              Like
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-600"
            >
              <MessageCircle className="w-5 h-5" />
              Comment
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-green-600"
            >
              <Share2 className="w-5 h-5" />
              Share
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-blue-600"
            >
              <Send className="w-5 h-5" />
              Send
            </Button>
          </div>
        </div>

        {/* Comments Thread */}
        {showComments && (
          <div className="mt-4 pt-4 border-t">
            <CommentsThread postId={post.id} />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
