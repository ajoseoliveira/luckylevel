import { render, screen } from "@testing-library/react"
import { PostCard } from "@/components/feed/post-card"

const mockPost = {
  id: "1",
  content: "Test post content",
  like_count: 2,
  comment_count: 1,
  created_at: new Date().toISOString(),
  author: {
    username: "testuser",
    full_name: "Test User",
    avatar_url: null,
  },
}

test("renders post content and interaction buttons", () => {
  render(<PostCard post={mockPost} />)

  expect(screen.getByText("Test post content")).toBeInTheDocument()
  expect(screen.getByRole("button", { name: /like/i })).toBeInTheDocument()
  expect(screen.getByRole("button", { name: /comment/i })).toBeInTheDocument()
  expect(screen.getByText("2")).toBeInTheDocument() // like count
  expect(screen.getByText("1")).toBeInTheDocument() // comment count
})
