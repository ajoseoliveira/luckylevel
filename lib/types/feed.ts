export interface UserRef {
  id: string
  name: string
  avatar?: string | null
  title?: string
  verified?: boolean
}

export interface MediaItem {
  type: "image" | "video"
  url: string
  alt?: string
  thumb?: string
  width: number
  height: number
}

export interface LinkPreview {
  url: string
  title: string
  description?: string
  image?: string
  domain: string
}

export interface PostStats {
  likes: number
  comments: number
  shares: number
  views?: number
}

export interface ViewerState {
  liked: boolean
  mutedAuthor: boolean
  followingAuthor: boolean
}

export interface Post {
  id: string
  author: UserRef
  createdAt: string
  visibility: "public" | "connections"
  text: string
  media?: MediaItem[]
  linkPreview?: LinkPreview
  stats: PostStats
  viewer: ViewerState
  tags?: string[]
}

export interface Comment {
  id: string
  postId: string
  author: UserRef
  text: string
  createdAt: string
  parentId?: string
  stats: { likes: number }
  viewer: { liked: boolean }
}

export interface FeedPage {
  items: Post[]
  nextCursor?: string
}

export interface SuggestedUser {
  id: string
  name: string
  avatar?: string | null
  title?: string
  mutualConnections?: number
  reason?: string
}

export interface FeedRow {
  id: string
  user_id: string
  content: string
  created_at: string
  visibility: "public" | "connections"
  media?: {
    kind: "image" | "video"
    url: string
    width?: number
    height?: number
    alt?: string
  }[]
  stats?: {
    likes: number
    comments: number
    shares: number
    views?: number
  }
}
