"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PostSkeleton } from "@/components/ui/skeleton"
import { Sidebar } from "@/components/sidebar"
import {
  Heart,
  MessageCircle,
  Share2,
  Building2,
  MapPin,
  DollarSign,
  Briefcase,
  Users,
  MoreHorizontal,
  Send,
  Loader2,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Post {
  id: string
  content: string
  post_type: "text" | "job" | "service"
  job_title?: string
  company_name?: string
  location?: string
  salary_min?: number
  salary_max?: number
  currency?: string
  created_at: string
  likes_count: number
  comments_count: number
  user_liked: boolean
  users: {
    id: string
    full_name: string
    avatar_url: string
    is_premium: boolean
    title?: string
  }
  comments?: Comment[]
}

interface Comment {
  id: string
  content: string
  created_at: string
  users: {
    full_name: string
    avatar_url: string
  }
}

interface JobFeedContentProps {
  user: {
    id: string
    email?: string
  }
  userData: {
    full_name: string
    avatar_url: string
    is_premium: boolean
  } | null
}

export default function JobFeedContent({ user, userData }: JobFeedContentProps) {
  const { toast } = useToast()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [postType, setPostType] = useState<"text" | "job" | "service">("text")
  const [showComments, setShowComments] = useState<string | null>(null)
  const [newComment, setNewComment] = useState("")

  // Create post form state
  const [newPost, setNewPost] = useState({
    content: "",
    job_title: "",
    company_name: "",
    location: "",
    salary_min: "",
    salary_max: "",
    currency: "USD",
  })

  const [submittingPost, setSubmittingPost] = useState(false)
  const [likingPosts, setLikingPosts] = useState<Set<string>>(new Set())
  const [commentingPosts, setCommentingPosts] = useState<Set<string>>(new Set())
  const [loadingComments, setLoadingComments] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      const response = await fetch("/api/feed/posts", {
        credentials: "include",
      })

      if (!response.ok) {
        // If API fails, show empty state instead of error
        setPosts([])
        setLoading(false)
        return
      }

      const data = await response.json()
      setPosts(data.posts || [])
    } catch (error) {
      console.log("Feed API not available, showing empty state")
      setPosts([])
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!userData?.is_premium && postType !== "text") {
      toast({
        title: "Premium Required",
        description: "Premium subscription required to post jobs and services",
        variant: "destructive",
      })
      return
    }

    setSubmittingPost(true)

    try {
      const postData = {
        content: newPost.content,
        post_type: postType,
        ...(postType === "job" && {
          job_title: newPost.job_title,
          company_name: newPost.company_name,
          location: newPost.location,
          salary_min: newPost.salary_min ? Number.parseInt(newPost.salary_min) : null,
          salary_max: newPost.salary_max ? Number.parseInt(newPost.salary_max) : null,
          currency: newPost.currency,
        }),
        ...(postType === "service" && {
          job_title: newPost.job_title,
          company_name: newPost.company_name,
          location: newPost.location,
          salary_min: newPost.salary_min ? Number.parseInt(newPost.salary_min) : null,
          currency: newPost.currency,
        }),
      }

      const response = await fetch("/api/feed/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(postData),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Post created successfully!",
        })
        setShowCreateModal(false)
        setNewPost({
          content: "",
          job_title: "",
          company_name: "",
          location: "",
          salary_min: "",
          salary_max: "",
          currency: "USD",
        })
        setPostType("text")
        fetchPosts()
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to create post",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error creating post",
        variant: "destructive",
      })
    } finally {
      setSubmittingPost(false)
    }
  }

  const handleLike = async (postId: string) => {
    if (likingPosts.has(postId)) return

    setLikingPosts((prev) => new Set(prev).add(postId))

    try {
      const response = await fetch(`/api/feed/posts/${postId}/like`, {
        method: "POST",
      })

      if (response.ok) {
        setPosts(
          posts.map((post) =>
            post.id === postId
              ? {
                  ...post,
                  user_liked: !post.user_liked,
                  likes_count: post.user_liked ? post.likes_count - 1 : post.likes_count + 1,
                }
              : post,
          ),
        )
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error updating like",
        variant: "destructive",
      })
    } finally {
      setLikingPosts((prev) => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
    }
  }

  const handleComment = async (postId: string) => {
    if (!newComment.trim() || commentingPosts.has(postId)) return

    setCommentingPosts((prev) => new Set(prev).add(postId))

    try {
      const response = await fetch(`/api/feed/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment }),
      })

      if (response.ok) {
        setNewComment("")
        // Refresh comments for this post
        fetchPostComments(postId)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error posting comment",
        variant: "destructive",
      })
    } finally {
      setCommentingPosts((prev) => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
    }
  }

  const fetchPostComments = async (postId: string) => {
    setLoadingComments((prev) => new Set(prev).add(postId))

    try {
      const response = await fetch(`/api/feed/posts/${postId}/comments`)
      const data = await response.json()

      if (response.ok) {
        setPosts(
          posts.map((post) =>
            post.id === postId ? { ...post, comments: data.comments, comments_count: data.comments.length } : post,
          ),
        )
      }
    } catch (error) {
      console.error("Error fetching comments")
    } finally {
      setLoadingComments((prev) => {
        const newSet = new Set(prev)
        newSet.delete(postId)
        return newSet
      })
    }
  }

  const formatSalary = (min?: number, max?: number, currency?: string) => {
    if (!min && !max) return ""

    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: 0,
    })

    if (min && max) {
      return `${formatter.format(min)} - ${formatter.format(max)}`
    } else if (min) {
      return `From ${formatter.format(min)}`
    } else if (max) {
      return `Up to ${formatter.format(max)}`
    }
    return ""
  }

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case "job":
        return <Briefcase className="w-4 h-4" />
      case "service":
        return <Users className="w-4 h-4" />
      default:
        return null
    }
  }

  const getPostTypeColor = (type: string) => {
    switch (type) {
      case "job":
        return "bg-blue-100 text-blue-800"
      case "service":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Feed</h1>
            <p className="text-gray-600">Connect, share opportunities, and grow your network</p>
          </div>

          {/* Create Post Card */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={userData?.avatar_url || "/placeholder.svg"} />
                  <AvatarFallback>
                    {userData?.full_name
                      ?.split(" ")
                      .map((n) => n[0])
                      .join("") || "U"}
                  </AvatarFallback>
                </Avatar>
                <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
                  <DialogTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex-1 justify-start text-gray-500 hover:bg-gray-50 bg-transparent"
                    >
                      What's on your mind, {userData?.full_name?.split(" ")[0] || "there"}?
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Create a post</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreatePost} className="space-y-4">
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={userData?.avatar_url || "/placeholder.svg"} />
                          <AvatarFallback>
                            {userData?.full_name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("") || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{userData?.full_name}</p>
                          <Select
                            value={postType}
                            onValueChange={(value: "text" | "job" | "service") => setPostType(value)}
                          >
                            <SelectTrigger className="w-32 h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text Post</SelectItem>
                              {userData?.is_premium && (
                                <>
                                  <SelectItem value="job">Job Post</SelectItem>
                                  <SelectItem value="service">Service</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Textarea
                        value={newPost.content}
                        onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                        placeholder={
                          postType === "job"
                            ? "Describe the job opportunity..."
                            : postType === "service"
                              ? "Describe your service..."
                              : "What do you want to talk about?"
                        }
                        rows={4}
                        required
                      />

                      {postType === "job" && (
                        <div className="space-y-3 p-4 bg-blue-50 rounded-lg">
                          <h4 className="font-medium text-blue-900">Job Details</h4>
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              placeholder="Job Title"
                              value={newPost.job_title}
                              onChange={(e) => setNewPost({ ...newPost, job_title: e.target.value })}
                              required
                            />
                            <Input
                              placeholder="Company"
                              value={newPost.company_name}
                              onChange={(e) => setNewPost({ ...newPost, company_name: e.target.value })}
                              required
                            />
                          </div>
                          <Input
                            placeholder="Location"
                            value={newPost.location}
                            onChange={(e) => setNewPost({ ...newPost, location: e.target.value })}
                          />
                          <div className="grid grid-cols-3 gap-2">
                            <Input
                              type="number"
                              placeholder="Min Salary"
                              value={newPost.salary_min}
                              onChange={(e) => setNewPost({ ...newPost, salary_min: e.target.value })}
                            />
                            <Input
                              type="number"
                              placeholder="Max Salary"
                              value={newPost.salary_max}
                              onChange={(e) => setNewPost({ ...newPost, salary_max: e.target.value })}
                            />
                            <Select
                              value={newPost.currency}
                              onValueChange={(value) => setNewPost({ ...newPost, currency: value })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="EUR">EUR</SelectItem>
                                <SelectItem value="BRL">BRL</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      )}

                      {postType === "service" && (
                        <div className="space-y-3 p-4 bg-green-50 rounded-lg">
                          <h4 className="font-medium text-green-900">Service Details</h4>
                          <div className="grid grid-cols-1 gap-3">
                            <Input
                              placeholder="Service Title (e.g., Logo Design, Web Development)"
                              value={newPost.job_title}
                              onChange={(e) => setNewPost({ ...newPost, job_title: e.target.value })}
                              required
                            />
                            <Input
                              placeholder="Your Company/Brand Name"
                              value={newPost.company_name}
                              onChange={(e) => setNewPost({ ...newPost, company_name: e.target.value })}
                            />
                            <Input
                              placeholder="Service Location or 'Remote'"
                              value={newPost.location}
                              onChange={(e) => setNewPost({ ...newPost, location: e.target.value })}
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <Input
                                type="number"
                                placeholder="Starting Price"
                                value={newPost.salary_min}
                                onChange={(e) => setNewPost({ ...newPost, salary_min: e.target.value })}
                              />
                              <Select
                                value={newPost.currency}
                                onValueChange={(value) => setNewPost({ ...newPost, currency: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="USD">USD</SelectItem>
                                  <SelectItem value="EUR">EUR</SelectItem>
                                  <SelectItem value="BRL">BRL</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={submittingPost}>
                          {submittingPost ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Posting...
                            </>
                          ) : (
                            "Post"
                          )}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardContent>
          </Card>

          {/* Posts Feed */}
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <PostSkeleton />
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <Card key={post.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-6">
                    {/* Post Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={post.users?.avatar_url || "/placeholder.svg"} />
                          <AvatarFallback>
                            {post.users?.full_name
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("") || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{post.users?.full_name || "Unknown User"}</p>
                            {post.users?.is_premium && (
                              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs">
                                Premium
                              </Badge>
                            )}
                            {post.post_type !== "text" && (
                              <Badge className={`${getPostTypeColor(post.post_type)} text-xs`}>
                                {getPostTypeIcon(post.post_type)}
                                <span className="ml-1">{post.post_type}</span>
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">
                            {post.users?.title || "Member"} • {new Date(post.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Job Details */}
                    {post.post_type === "job" && (
                      <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                        <h3 className="font-semibold text-blue-900 mb-2">{post.job_title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-blue-700">
                          {post.company_name && (
                            <div className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {post.company_name}
                            </div>
                          )}
                          {post.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {post.location}
                            </div>
                          )}
                          {(post.salary_min || post.salary_max) && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              {formatSalary(post.salary_min, post.salary_max, post.currency)}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Service Details */}
                    {post.post_type === "service" && (
                      <div className="mb-4 p-4 bg-green-50 rounded-lg">
                        <h3 className="font-semibold text-green-900 mb-2">{post.job_title}</h3>
                        <div className="flex flex-wrap gap-4 text-sm text-green-700">
                          {post.company_name && (
                            <div className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {post.company_name}
                            </div>
                          )}
                          {post.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {post.location}
                            </div>
                          )}
                          {post.salary_min && (
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4" />
                              Starting at {formatSalary(post.salary_min, undefined, post.currency)}
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Post Content */}
                    <div className="mb-4">
                      <p className="text-gray-900 whitespace-pre-wrap">{post.content}</p>
                    </div>

                    {/* Post Actions */}
                    <div className="flex items-center justify-between pt-3 border-t">
                      <div className="flex items-center gap-6">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLike(post.id)}
                          disabled={likingPosts.has(post.id)}
                          className={`flex items-center gap-2 ${post.user_liked ? "text-red-600" : "text-gray-600"}`}
                        >
                          {likingPosts.has(post.id) ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Heart className={`w-4 h-4 ${post.user_liked ? "fill-current" : ""}`} />
                          )}
                          <span>{post.likes_count}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (showComments === post.id) {
                              setShowComments(null)
                            } else {
                              setShowComments(post.id)
                              fetchPostComments(post.id)
                            }
                          }}
                          className="flex items-center gap-2 text-gray-600"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>{post.comments_count}</span>
                        </Button>
                        <Button variant="ghost" size="sm" className="flex items-center gap-2 text-gray-600">
                          <Share2 className="w-4 h-4" />
                          Share
                        </Button>
                      </div>
                      {post.post_type === "job" && (
                        <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                          Apply Now
                        </Button>
                      )}
                      {post.post_type === "service" && (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          Contact for Service
                        </Button>
                      )}
                    </div>

                    {/* Comments Section */}
                    {showComments === post.id && (
                      <div className="mt-4 pt-4 border-t space-y-4">
                        {/* Add Comment */}
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={userData?.avatar_url || "/placeholder.svg"} />
                            <AvatarFallback>
                              {userData?.full_name
                                ?.split(" ")
                                .map((n) => n[0])
                                .join("") || "U"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 flex gap-2">
                            <Input
                              placeholder="Write a comment..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              onKeyPress={(e) => {
                                if (e.key === "Enter") {
                                  handleComment(post.id)
                                }
                              }}
                            />
                            <Button
                              size="sm"
                              onClick={() => handleComment(post.id)}
                              disabled={!newComment.trim() || commentingPosts.has(post.id)}
                            >
                              {commentingPosts.has(post.id) ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Send className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        </div>

                        {/* Comments List */}
                        {loadingComments.has(post.id) ? (
                          <div className="flex items-center justify-center py-4">
                            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
                            <span className="ml-2 text-sm text-gray-500">Loading comments...</span>
                          </div>
                        ) : (
                          post.comments?.map((comment) => (
                            <div key={comment.id} className="flex items-start gap-3">
                              <Avatar className="w-8 h-8">
                                <AvatarImage src={comment.users?.avatar_url || "/placeholder.svg"} />
                                <AvatarFallback>
                                  {comment.users?.full_name
                                    ?.split(" ")
                                    .map((n) => n[0])
                                    .join("") || "U"}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="bg-gray-100 rounded-lg p-3">
                                  <p className="font-medium text-sm">{comment.users?.full_name || "Unknown User"}</p>
                                  <p className="text-sm">{comment.content}</p>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  {new Date(comment.created_at).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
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
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
