"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Heart, Reply } from "lucide-react"
import type { Comment } from "@/lib/types/feed"

interface CommentsThreadProps {
  postId: string
}

export function CommentsThread({ postId }: CommentsThreadProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [isPosting, setIsPosting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComments()
  }, [postId])

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/feed/posts/${postId}/comments`, {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        setComments(data.items || [])
      } else {
        // Show demo comments on error
        setComments([
          {
            id: "demo-comment-1",
            postId,
            author: {
              id: "demo-user-2",
              name: "Jane Smith",
              avatar: null,
              title: "Product Manager",
            },
            text: "Great insights! Thanks for sharing this perspective.",
            createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
            stats: { likes: 2 },
            viewer: { liked: false },
          },
        ])
      }
    } catch (error) {
      console.error("Failed to fetch comments:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim() || isPosting) return

    setIsPosting(true)
    try {
      const response = await fetch(`/api/feed/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ text: newComment.trim() }),
      })

      if (response.ok) {
        // Optimistic update
        const tempComment: Comment = {
          id: `temp-${Date.now()}`,
          postId,
          author: {
            id: "current-user",
            name: "You",
            avatar: null,
          },
          text: newComment.trim(),
          createdAt: new Date().toISOString(),
          stats: { likes: 0 },
          viewer: { liked: false },
        }

        setComments((prev) => [...prev, tempComment])
        setNewComment("")
      }
    } catch (error) {
      console.error("Failed to post comment:", error)
    } finally {
      setIsPosting(false)
    }
  }

  const handleLikeComment = async (commentId: string) => {
    const comment = comments.find((c) => c.id === commentId)
    if (!comment) return

    const wasLiked = comment.viewer.liked

    // Optimistic update
    setComments((prev) =>
      prev.map((c) =>
        c.id === commentId
          ? {
              ...c,
              viewer: { ...c.viewer, liked: !wasLiked },
              stats: { ...c.stats, likes: wasLiked ? c.stats.likes - 1 : c.stats.likes + 1 },
            }
          : c,
      ),
    )

    try {
      const response = await fetch(`/api/feed/comments/${commentId}/like`, {
        method: wasLiked ? "DELETE" : "POST",
        credentials: "include",
      })

      if (!response.ok) {
        // Revert on error
        setComments((prev) => prev.map((c) => (c.id === commentId ? comment : c)))
      }
    } catch (error) {
      console.error("Like comment error:", error)
      // Revert on error
      setComments((prev) => prev.map((c) => (c.id === commentId ? comment : c)))
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return "now"
    if (diffInMinutes < 60) return `${diffInMinutes}m`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`
    return `${Math.floor(diffInMinutes / 1440)}d`
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 bg-gray-200 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="w-24 h-4 bg-gray-200 rounded" />
              <div className="w-full h-4 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Comments List */}
      {comments.map((comment) => (
        <div key={comment.id} className="flex gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={comment.author.avatar || undefined} />
            <AvatarFallback className="text-xs">
              {comment.author.name
                .split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <div className="bg-gray-50 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm text-gray-900">{comment.author.name}</span>
                {comment.author.title && <span className="text-xs text-gray-500">{comment.author.title}</span>}
              </div>
              <p className="text-sm text-gray-900">{comment.text}</p>
            </div>

            <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
              <button
                onClick={() => handleLikeComment(comment.id)}
                className={`flex items-center gap-1 hover:text-red-600 ${comment.viewer.liked ? "text-red-600" : ""}`}
              >
                <Heart className={`w-3 h-3 ${comment.viewer.liked ? "fill-current" : ""}`} />
                {comment.stats.likes > 0 && comment.stats.likes}
              </button>

              <button className="hover:text-blue-600 flex items-center gap-1">
                <Reply className="w-3 h-3" />
                Reply
              </button>

              <span>{formatTimeAgo(comment.createdAt)}</span>
            </div>
          </div>
        </div>
      ))}

      {/* Comment Composer */}
      <form onSubmit={handleSubmitComment} className="flex gap-3">
        <Avatar className="w-8 h-8">
          <AvatarFallback className="text-xs">You</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="min-h-[60px] text-sm"
            maxLength={1000}
          />

          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-400">{newComment.length}/1000</span>

            <Button type="submit" size="sm" disabled={!newComment.trim() || isPosting}>
              {isPosting ? "Posting..." : "Comment"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
