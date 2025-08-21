import SignUpForm from "@/components/sign-up-form"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <img
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo_Lucky-r651dbXJVS7qFvLMbplYlilKWKZymL.png"
                alt="Lucky Level Logo"
                className="w-8 h-8 object-contain"
              />
              <span className="text-xl font-bold text-gray-900">Lucky Level</span>
            </Link>

            <Link href="/">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar ao site
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100vh-4rem)]">
        {/* Left side - Content */}
        <div className="hidden lg:flex lg:w-1/2 bg-gray-50 items-center justify-center p-12">
          <div className="max-w-md">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Cadastre-se na Lucky Level</h1>
            <p className="text-lg text-gray-600 mb-8">
              Se ainda não faz parte da Lucky Level, cadastre-se e descubra uma nova forma de coordenar ou prestar
              serviços no ecossistema global de games.
            </p>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                <span className="text-gray-700">Contratos inteligentes com validação automática</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                <span className="text-gray-700">Execução de pagamentos sem erros e sem atrasos</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                <span className="text-gray-700">Perfis com reputações públicas e histórico técnico</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-teal-600 rounded-full"></div>
                <span className="text-gray-700">Uma infraestrutura Web3 segura, clara e rastreável</span>
              </div>
            </div>

            <div className="mt-8 p-4 bg-teal-50 rounded-lg border border-teal-200">
              <h3 className="font-semibold text-teal-900 mb-2">Segurança de ponta a ponta</h3>
              <p className="text-sm text-teal-700">
                A Lucky Level utiliza autenticação criptografada e infraestrutura Web3 para garantir a integridade das
                informações, a confiabilidade dos pagamentos e a proteção de todos os usuários.
              </p>
            </div>
          </div>
        </div>

        {/* Right side - Form */}
        <div className="flex-1 flex items-center justify-center p-8">
          <SignUpForm />
        </div>
      </div>
    </div>
  )
}
