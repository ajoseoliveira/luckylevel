"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react"
import Link from "next/link"

interface BlogPost {
  id: string
  title: string
  excerpt: string
  author: string
  category: string
  published: boolean
  featured: boolean
  created_at: string
  read_time: number
}

export default function BlogAdminDashboard() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if admin is logged in
    const token = localStorage.getItem("blog_admin_token")
    if (!token) {
      router.push("/blog/admin/login")
      return
    }

    // Load posts
    loadPosts()
  }, [router])

  const loadPosts = async () => {
    try {
      // Mock data for now - replace with actual API call
      const mockPosts: BlogPost[] = [
        {
          id: "1",
          title: "O Futuro da Gestão de Freelancers em Games: Como a Web3 Está Transformando o Setor",
          excerpt: "Análise profunda sobre como contratos inteligentes e blockchain estão revolucionando...",
          author: "Equipe Lucky Level",
          category: "Web3",
          published: true,
          featured: true,
          created_at: "2024-01-15T10:00:00Z",
          read_time: 8,
        },
        {
          id: "2",
          title: "Liderança Híbrida: Coordenando Equipes Distribuídas com Eficiência",
          excerpt: "Estratégias comprovadas para gerenciar squads remotos e freelancers...",
          author: "Ana Silva",
          category: "Liderança",
          published: true,
          featured: false,
          created_at: "2024-01-12T10:00:00Z",
          read_time: 6,
        },
        {
          id: "3",
          title: "Rascunho: Novas Tendências em IA para Games",
          excerpt: "Artigo em desenvolvimento sobre inteligência artificial...",
          author: "Carlos Tech",
          category: "Tecnologia",
          published: false,
          featured: false,
          created_at: "2024-01-10T10:00:00Z",
          read_time: 5,
        },
      ]

      setPosts(mockPosts)
    } catch (error) {
      console.error("Erro ao carregar posts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("blog_admin_token")
    router.push("/blog/admin/login")
  }

  const togglePublished = async (postId: string) => {
    // Mock toggle - replace with actual API call
    setPosts(posts.map((post) => (post.id === postId ? { ...post, published: !post.published } : post)))
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <img
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo_Lucky-r651dbXJVS7qFvLMbplYlilKWKZymL.png"
                  alt="Lucky Level"
                  className="h-8 w-auto"
                />
                <span className="text-xl font-bold text-gray-900">Lucky Level</span>
              </Link>
              <span className="text-gray-400">|</span>
              <h1 className="text-xl font-semibold text-gray-900">Admin do Blog</h1>
            </div>

            <div className="flex items-center space-x-4">
              <Link href="/blog">
                <Button variant="outline">Ver Blog</Button>
              </Link>
              <Button onClick={handleLogout} variant="ghost">
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gerenciar Posts</h2>
            <p className="text-gray-600">Crie e gerencie as publicações do blog</p>
          </div>
          <Link href="/blog/admin/new-post">
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Novo Post
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-blue-600">{posts.length}</div>
              <div className="text-sm text-gray-600">Total de Posts</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-green-600">{posts.filter((p) => p.published).length}</div>
              <div className="text-sm text-gray-600">Publicados</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-orange-600">{posts.filter((p) => !p.published).length}</div>
              <div className="text-sm text-gray-600">Rascunhos</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-purple-600">{posts.filter((p) => p.featured).length}</div>
              <div className="text-sm text-gray-600">Em Destaque</div>
            </CardContent>
          </Card>
        </div>

        {/* Posts List */}
        <Card>
          <CardHeader>
            <CardTitle>Posts do Blog</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {posts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{post.title}</h3>
                      <Badge variant={post.published ? "default" : "secondary"}>
                        {post.published ? "Publicado" : "Rascunho"}
                      </Badge>
                      {post.featured && (
                        <Badge variant="outline" className="bg-purple-50 text-purple-700">
                          Destaque
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{post.excerpt}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <span>Por {post.author}</span>
                      <span>Categoria: {post.category}</span>
                      <span>{post.read_time} min de leitura</span>
                      <span>{new Date(post.created_at).toLocaleDateString("pt-BR")}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => togglePublished(post.id)}>
                      {post.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
