"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Mail, MessageCircle, Send } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { contactSchema, type ContactFormData } from "@/lib/validations"

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    contactType: "",
    message: "",
  })

  const [validationErrors, setValidationErrors] = useState<Partial<ContactFormData>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form data
    const result = contactSchema.safeParse(formData)
    if (!result.success) {
      const errors: Partial<ContactFormData> = {}
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          errors[error.path[0] as keyof ContactFormData] = error.message
        }
      })
      setValidationErrors(errors)
      return
    }

    setValidationErrors({})
    setIsSubmitting(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))
      console.log("Form submitted:", formData)
      setSubmitSuccess(true)
      setFormData({ name: "", email: "", contactType: "", message: "" })
    } catch (error) {
      console.error("Error submitting form:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (validationErrors[field as keyof ContactFormData]) {
      setValidationErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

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
              <Link href="/why-lucky-level" className="text-gray-600 hover:text-gray-900 transition-colors">
                Por que Lucky Level
              </Link>
              <Link href="/contact" className="text-blue-600 font-medium">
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
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Entre em Contato</h1>
          <p className="text-xl text-gray-600 mb-8">
            Estamos aqui para ajudar você a transformar a gestão de freelancers no seu projeto
          </p>
        </div>
      </section>

      {/* Contact Section */}
      <section className="px-4 sm:px-6 lg:px-8 mb-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Envie sua mensagem</h2>

                {submitSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded mb-6">
                    Mensagem enviada com sucesso! Entraremos em contato em breve.
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">
                      Nome completo
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      className={`mt-1 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${validationErrors.name ? "border-red-500" : ""}`}
                      placeholder="Seu nome completo"
                      required
                    />
                    {validationErrors.name && <p className="text-sm text-red-600 mt-1">{validationErrors.name}</p>}
                  </div>

                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      E-mail
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className={`mt-1 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${validationErrors.email ? "border-red-500" : ""}`}
                      placeholder="seu@email.com"
                      required
                    />
                    {validationErrors.email && <p className="text-sm text-red-600 mt-1">{validationErrors.email}</p>}
                  </div>

                  <div>
                    <Label htmlFor="contactType" className="text-sm font-medium text-gray-700">
                      Tipo de contato
                    </Label>
                    <Select
                      value={formData.contactType}
                      onValueChange={(value) => handleInputChange("contactType", value)}
                    >
                      <SelectTrigger
                        className={`mt-1 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${validationErrors.contactType ? "border-red-500" : ""}`}
                      >
                        <SelectValue placeholder="Selecione o tipo de contato" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="suporte">Suporte Técnico</SelectItem>
                        <SelectItem value="parceria">Parceria Comercial</SelectItem>
                        <SelectItem value="imprensa">Imprensa</SelectItem>
                        <SelectItem value="demo">Solicitar Demonstração</SelectItem>
                        <SelectItem value="outros">Outros</SelectItem>
                      </SelectContent>
                    </Select>
                    {validationErrors.contactType && (
                      <p className="text-sm text-red-600 mt-1">{validationErrors.contactType}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="message" className="text-sm font-medium text-gray-700">
                      Mensagem
                    </Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleInputChange("message", e.target.value)}
                      className={`mt-1 bg-white border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${validationErrors.message ? "border-red-500" : ""}`}
                      placeholder="Descreva como podemos ajudar você..."
                      rows={5}
                      required
                    />
                    {validationErrors.message && (
                      <p className="text-sm text-red-600 mt-1">{validationErrors.message}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">{formData.message.length}/1000 caracteres</p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Enviando...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Enviar mensagem
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Outras formas de contato</h2>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Mail className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">E-mail institucional</h3>
                      <p className="text-gray-600 mb-2">Para questões gerais e suporte</p>
                      <a href="mailto:contato@luckylevel.io" className="text-blue-600 hover:text-blue-700 font-medium">
                        contato@luckylevel.io
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">WhatsApp Business</h3>
                      <p className="text-gray-600 mb-2">Atendimento rápido e direto</p>
                      <a
                        href="https://wa.me/5511999999999"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        +55 (11) 99999-9999
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">Discord</h3>
                      <p className="text-gray-600 mb-2">Comunidade e suporte técnico</p>
                      <a
                        href="https://discord.gg/luckylevel"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        discord.gg/luckylevel
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Horário de atendimento</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span>Segunda a Sexta</span>
                    <span>9h às 18h (BRT)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sábado</span>
                    <span>9h às 14h (BRT)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Domingo</span>
                    <span>Fechado</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-3">Precisa de uma demonstração?</h3>
                <p className="text-blue-700 mb-4 text-sm">
                  Agende uma apresentação personalizada da plataforma Lucky Level e descubra como podemos otimizar sua
                  gestão de freelancers.
                </p>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Solicitar demonstração</Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Perguntas Frequentes</h2>
          <div className="space-y-6">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-2">
                  Como funciona a integração com contratos inteligentes?
                </h3>
                <p className="text-gray-600">
                  Nossa plataforma utiliza blockchain para automatizar pagamentos e garantir transparência total nas
                  transações entre estúdios e freelancers.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-2">Qual o tempo de implementação da plataforma?</h3>
                <p className="text-gray-600">
                  A implementação básica leva de 1 a 2 semanas, incluindo migração de dados, treinamento da equipe e
                  configuração personalizada.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-gray-900 mb-2">A Lucky Level oferece suporte técnico?</h3>
                <p className="text-gray-600">
                  Sim, oferecemos suporte técnico completo via e-mail, WhatsApp e Discord, além de documentação
                  detalhada e tutoriais.
                </p>
              </CardContent>
            </Card>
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
              <p className="text-gray-400 mb-4">
                A infraestrutura Web3 para coordenar freelancers no mercado de games.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">LinkedIn</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.338 16.338H13.67V12.16c0-.995-.017-2.277-1.387-2.277-1.39 0-1.601 1.086-1.601 2.207v4.248H8.014v-8.59h2.559v1.174h.037c.356-.675 1.227-1.387 2.526-1.387 2.703 0 3.203 1.778 3.203 4.092v4.711zM5.005 6.575a1.548 1.548 0 11-.003-3.096 1.548 1.548 0 01.003 3.096zm-1.337 9.763H6.34v-8.59H3.667v8.59zM17.668 1H2.328C1.595 1 1 1.581 1 2.298v15.403C1 18.418 1.595 19 2.328 19h15.34c.734 0 1.332-.582 1.332-1.299V2.298C19 1.581 18.402 1 17.668 1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">Twitter</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M6.29 18.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0020 3.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 010 16.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <span className="sr-only">Discord</span>
                  <MessageCircle className="h-5 w-5" />
                </a>
              </div>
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
                <li>
                  <a href="mailto:contato@luckylevel.io" className="hover:text-white transition-colors">
                    Suporte
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <Link href="/cookies" className="hover:text-white transition-colors">
                    Política de Cookies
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
