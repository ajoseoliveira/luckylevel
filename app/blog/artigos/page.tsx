import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Clock, User, Search } from "lucide-react"
import Link from "next/link"

const allPosts = [
  {
    id: 1,
    title: "O Futuro da Gestão de Freelancers em Games: Como a Web3 Está Transformando o Setor",
    excerpt:
      "Análise profunda sobre como contratos inteligentes e blockchain estão revolucionando a forma como estúdios e freelancers colaboram na produção de jogos digitais.",
    author: "Equipe Lucky Level",
    date: "15 de Janeiro, 2024",
    readTime: "8 min",
    category: "Web3",
    image: "/futuristic-blockchain-gaming.png",
  },
  {
    id: 2,
    title: "Liderança Híbrida: Coordenando Equipes Distribuídas com Eficiência",
    excerpt: "Estratégias comprovadas para gerenciar squads remotos e freelancers em projetos de games complexos.",
    author: "Ana Silva",
    date: "12 de Janeiro, 2024",
    readTime: "6 min",
    category: "Liderança",
    image: "/gaming-remote-collaboration.png",
  },
  {
    id: 3,
    title: "Cases de Sucesso: Como Estúdios Reduziram Custos em 40% com Automação",
    excerpt: "Estudo detalhado de três estúdios que implementaram processos automatizados para gestão de freelancers.",
    author: "Carlos Mendes",
    date: "10 de Janeiro, 2024",
    readTime: "10 min",
    category: "Cases",
    image: "/gaming-studio-automation.png",
  },
  {
    id: 4,
    title: "Tendências 2024: O Que Esperar do Mercado de Freelancers em Games",
    excerpt:
      "Análise das principais tendências que moldarão o mercado de talentos independentes na indústria de jogos.",
    author: "Marina Costa",
    date: "8 de Janeiro, 2024",
    readTime: "7 min",
    category: "Tendências",
    image: "/gaming-trends-freelancers-2024.png",
  },
  {
    id: 5,
    title: "Contratos Inteligentes na Prática: Implementação em Projetos Reais",
    excerpt:
      "Guia técnico sobre como implementar contratos inteligentes para automatizar pagamentos e entregas em projetos de games.",
    author: "Roberto Tech",
    date: "5 de Janeiro, 2024",
    readTime: "12 min",
    category: "Tecnologia",
    image: "/smart-contracts-gaming.png",
  },
  {
    id: 6,
    title: "Gestão de Performance: Métricas Essenciais para Freelancers",
    excerpt: "Como medir e otimizar a performance de freelancers usando dados e analytics avançados.",
    author: "Lucia Analytics",
    date: "3 de Janeiro, 2024",
    readTime: "9 min",
    category: "Gestão",
    image: "/freelancer-performance-dashboard.png",
  },
  {
    id: 7,
    title: "Segurança em Pagamentos Web3: Protegendo Estúdios e Freelancers",
    excerpt: "Melhores práticas de segurança para transações financeiras em plataformas descentralizadas.",
    author: "Pedro Security",
    date: "1 de Janeiro, 2024",
    readTime: "11 min",
    category: "Web3",
    image: "/web3-payment-security-blockchain-gaming.png",
  },
  {
    id: 8,
    title: "Escalabilidade em Produção: Gerenciando 100+ Freelancers Simultaneamente",
    excerpt: "Estratégias e ferramentas para escalar operações de freelancers sem perder qualidade ou controle.",
    author: "Amanda Scale",
    date: "28 de Dezembro, 2023",
    readTime: "14 min",
    category: "Gestão",
    image: "/freelancer-management-game.png",
  },
]

const categories = ["Todos", "Web3", "Liderança", "Cases", "Tendências", "Tecnologia", "Gestão"]

export default function AllArticlesPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">LL</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Lucky Level</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/" className="text-gray-600 hover:text-gray-900 transition-colors">
                Home
              </Link>
              <Link href="/blog" className="text-blue-600 font-medium">
                Blog
              </Link>
              <Link href="/why-lucky-level" className="text-gray-600 hover:text-gray-900 transition-colors">
                Por que Lucky Level
              </Link>
              <Link href="/contact" className="text-gray-600 hover:text-gray-900 transition-colors">
                Contato
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
                  Entrar
                </Button>
              </Link>
              <Link href="/auth/sign-up">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Criar conta</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Todos os Artigos</h1>
          <p className="text-xl text-gray-600 mb-8">
            Explore nossa biblioteca completa de insights sobre gestão de freelancers, Web3 e inovação em games
          </p>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="px-4 sm:px-6 lg:px-8 mb-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between mb-8">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Buscar artigos..."
                className="pl-10 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={category === "Todos" ? "default" : "outline"}
                  className={`px-4 py-2 text-sm cursor-pointer transition-colors ${
                    category === "Todos"
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "hover:bg-blue-50 hover:border-blue-200"
                  }`}
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {allPosts.map((post) => (
              <Card key={post.id} className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
                <img src={post.image || "/placeholder.svg"} alt={post.title} className="w-full h-48 object-cover" />
                <CardContent className="p-6">
                  <Badge className="mb-3 bg-gray-100 text-gray-700 border-gray-200">{post.category}</Badge>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">{post.title}</h3>
                  <p className="text-gray-600 mb-4 leading-relaxed">{post.excerpt}</p>
                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <User className="h-4 w-4 mr-2" />
                    <span className="mr-4">{post.author}</span>
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{post.readTime}</span>
                  </div>
                  <div className="text-sm text-gray-500 mb-4">{post.date}</div>
                  <Button variant="outline" className="w-full bg-transparent">
                    Ler artigo
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Load More */}
      <section className="px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-7xl mx-auto text-center">
          <Button variant="outline" size="lg" className="px-8 py-3 bg-transparent">
            Carregar mais artigos
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">LL</span>
                </div>
                <span className="text-xl font-bold">Lucky Level</span>
              </div>
              <p className="text-gray-400">A infraestrutura Web3 para coordenar freelancers no mercado de games.</p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Plataforma</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/auth/sign-up" className="hover:text-white transition-colors">
                    Criar conta
                  </Link>
                </li>
                <li>
                  <Link href="/auth/login" className="hover:text-white transition-colors">
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link href="/why-lucky-level" className="hover:text-white transition-colors">
                    Por que Lucky Level
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Recursos</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/blog" className="hover:text-white transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contato
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link href="#" className="hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Lucky Level. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
