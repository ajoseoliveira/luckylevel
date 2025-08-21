import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ArrowRight,
  Shield,
  Users,
  Zap,
  Globe,
  CheckCircle,
  Star,
  TrendingUp,
  Clock,
  DollarSign,
  Target,
  BarChart3,
} from "lucide-react"
import Link from "next/link"

const contractorBenefits = [
  {
    icon: Globe,
    title: "Centralização completa",
    description: "Todos os contratos, entregas e acordos em um só lugar, eliminando a dispersão de informações",
  },
  {
    icon: Shield,
    title: "Perfis validados",
    description: "Acesse freelancers com histórico público e reputação técnica comprovada",
  },
  {
    icon: Zap,
    title: "Pagamentos automatizados",
    description: "Condicione pagamentos à entrega aprovada, sem erros ou atrasos manuais",
  },
  {
    icon: BarChart3,
    title: "Decisões baseadas em dados",
    description: "Tome decisões estratégicas com base em métricas concretas, não em lembranças soltas",
  },
  {
    icon: TrendingUp,
    title: "Redução de retrabalho",
    description: "Processos claros e rastreáveis minimizam erros e aumentam a performance geral",
  },
  {
    icon: DollarSign,
    title: "Redução de custos",
    description: "Automatização de processos reduz custos operacionais em até 40%",
  },
]

const freelancerBenefits = [
  {
    icon: Star,
    title: "Visibilidade técnica",
    description: "Construa um histórico profissional valorizado e transparente no mercado",
  },
  {
    icon: Shield,
    title: "Contratos inteligentes",
    description: "Trabalhe com segurança total através de contratos automatizados na blockchain",
  },
  {
    icon: Target,
    title: "Clareza total",
    description: "Atue sempre com clareza sobre escopo, prazos e remuneração definidos",
  },
  {
    icon: TrendingUp,
    title: "Melhor posicionamento",
    description: "Posicione-se melhor no mercado com transparência e confiança comprovadas",
  },
  {
    icon: Clock,
    title: "Pagamentos garantidos",
    description: "Receba com segurança através de execução automatizada de pagamentos",
  },
  {
    icon: Users,
    title: "Rede profissional",
    description: "Conecte-se com estúdios e publishers de renome no ecossistema global",
  },
]

const differentials = [
  {
    icon: Shield,
    title: "Contratos inteligentes via blockchain",
    description:
      "Automatização completa de acordos com execução garantida, eliminando disputas e garantindo cumprimento de prazos e pagamentos.",
  },
  {
    icon: Zap,
    title: "Pagamentos automatizados e transparentes",
    description:
      "Sistema de pagamentos condicionais que libera recursos automaticamente após aprovação de entregas, com total rastreabilidade.",
  },
  {
    icon: Users,
    title: "Gestão de perfis com validação técnica",
    description:
      "Perfis profissionais com histórico público, avaliações verificadas e sistema de reputação baseado em entregas reais.",
  },
  {
    icon: DollarSign,
    title: "Redução de custos operacionais",
    description:
      "Automatização de processos administrativos reduz custos operacionais em até 40%, liberando recursos para produção.",
  },
  {
    icon: Globe,
    title: "Centralização de processos",
    description:
      "Plataforma única que integra contratação, gestão de projetos, comunicação e pagamentos em um ambiente seguro.",
  },
  {
    icon: TrendingUp,
    title: "Escalabilidade da produção",
    description:
      "Infraestrutura que permite gerenciar centenas de freelancers simultaneamente sem perder controle ou qualidade.",
  },
]

export default function WhyLuckyLevelPage() {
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
              <Link href="/blog" className="text-gray-600 hover:text-gray-900 transition-colors">
                Blog
              </Link>
              <Link href="/why-lucky-level" className="text-blue-600 font-medium">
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
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-blue-50 text-blue-700 border-blue-200">Plataforma Web3 Especializada</Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Por que usar a <span className="text-blue-600">Lucky Level</span>?
          </h1>
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            Um novo padrão de gestão para equipes híbridas no mercado de games
          </p>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">O cenário atual precisa mudar</h2>
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              A produção de games está mais descentralizada do que nunca. Estúdios e publishers operam com freelancers,
              parceiros e squads remotos distribuídos globalmente. Mas, na prática, ainda dependem de processos manuais
              e improvisados para gerir entregas, pagamentos e contratos.
            </p>
            <div className="bg-white p-8 rounded-2xl shadow-sm border">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                A Lucky Level foi criada para mudar esse cenário
              </h3>
              <p className="text-lg text-gray-600">
                Somos a primeira plataforma Web3 especializada na coordenação de equipes híbridas em jogos digitais,
                oferecendo uma infraestrutura que combina tecnologia, automação e rastreabilidade para escalar operações
                com segurança e previsibilidade.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Differentials */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Nossos diferenciais técnicos</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Tecnologia de ponta aplicada à gestão de talentos no mercado de games
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {differentials.map((differential, index) => (
              <Card key={index} className="p-6 border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <differential.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{differential.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{differential.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* For Contractors */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Para quem contrata</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Otimize a gestão de talentos e reduza gargalos operacionais. A Lucky Level oferece um ambiente integrado
              para coordenadores, estúdios e publishers que gerenciam múltiplos projetos e profissionais ao mesmo tempo.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {contractorBenefits.map((benefit, index) => (
              <Card key={index} className="p-6 border-0 shadow-lg">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="bg-white p-8 rounded-2xl shadow-sm border inline-block">
              <p className="text-2xl font-bold text-green-600 mb-2">Menos retrabalho. Mais performance.</p>
              <p className="text-gray-600">Resultados comprovados em estúdios de todos os tamanhos</p>
            </div>
          </div>
        </div>
      </section>

      {/* For Freelancers */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Para quem é contratado</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Ganhe visibilidade técnica e construa um histórico profissional valorizado. A Lucky Level oferece as
              ferramentas que freelancers, desenvolvedores, artistas e tech leads precisam para se destacar no mercado.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {freelancerBenefits.map((benefit, index) => (
              <Card key={index} className="p-6 border-0 shadow-lg">
                <CardContent className="p-0">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">{benefit.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <div className="bg-purple-50 p-8 rounded-2xl border border-purple-200 inline-block">
              <p className="text-2xl font-bold text-purple-600 mb-2">Mais autonomia. Mais oportunidades.</p>
              <p className="text-purple-700">Construa sua reputação em uma plataforma confiável</p>
            </div>
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tecnologia a serviço da eficiência</h2>
            <p className="text-lg text-gray-600">
              A Lucky Level opera com base em contratos inteligentes e infraestrutura Web3, garantindo:
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Transparência</h3>
              <p className="text-gray-600">nas relações de trabalho</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Rastreabilidade</h3>
              <p className="text-gray-600">em cada etapa da entrega</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Execução</h3>
              <p className="text-gray-600">de pagamentos automatizada e segura</p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Confiabilidade</h3>
              <p className="text-gray-600">um novo padrão no setor</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Pronto para transformar sua operação?</h2>
          <p className="text-lg text-gray-600 mb-8">
            Junte-se aos estúdios e freelancers que já descobriram uma nova forma de trabalhar no mercado de games.
            Explore a plataforma, crie sua conta e eleve o padrão da sua operação.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                Criar conta gratuita
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="px-8 py-3 bg-transparent">
                Solicitar demonstração
              </Button>
            </Link>
          </div>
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
