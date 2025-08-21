"use client"

import { useState } from "react"
import { Sidebar } from "@/components/sidebar"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Star, Zap, Crown } from "lucide-react"

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false)

  const plans = [
    {
      name: "Free",
      price: isAnnual ? 0 : 0,
      description: "Para começar sua jornada profissional",
      features: [
        "Acesso ao dashboard básico",
        "Visualizar estatísticas pessoais",
        "Receber notificações",
        "Suporte por email",
      ],
      buttonText: "Plano Atual",
      buttonVariant: "outline" as const,
      popular: false,
    },
    {
      name: "Premium",
      price: isAnnual ? 199 : 19.9,
      description: "Para profissionais que querem mais oportunidades",
      features: [
        "Tudo do plano Free",
        "Acesso ao Feed de Vagas Premium",
        "Postar vagas e serviços",
        "Aplicar para vagas exclusivas",
        "Sistema de propostas avançado",
        "Analytics detalhados",
        "Suporte prioritário",
      ],
      buttonText: "Upgrade para Premium",
      buttonVariant: "default" as const,
      popular: true,
    },
    {
      name: "Enterprise",
      price: isAnnual ? 499 : 49.9,
      description: "Para empresas e recrutadores",
      features: [
        "Tudo do plano Premium",
        "Múltiplas contas de usuário",
        "Dashboard de recrutamento",
        "API personalizada",
        "Integração com ATS",
        "Relatórios customizados",
        "Gerente de conta dedicado",
      ],
      buttonText: "Contatar Vendas",
      buttonVariant: "outline" as const,
      popular: false,
    },
  ]

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 ml-64">
        <div className="p-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="text-center mb-12">
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Escolha o plano ideal para você</h1>
              <p className="text-xl text-gray-600 mb-8">Desbloqueie todo o potencial da plataforma Luck level</p>

              {/* Toggle */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <span className={`text-sm ${!isAnnual ? "text-gray-900 font-medium" : "text-gray-500"}`}>Mensal</span>
                <button
                  onClick={() => setIsAnnual(!isAnnual)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isAnnual ? "bg-blue-600" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isAnnual ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className={`text-sm ${isAnnual ? "text-gray-900 font-medium" : "text-gray-500"}`}>Anual</span>
                {isAnnual && (
                  <Badge variant="secondary" className="ml-2">
                    2 meses grátis
                  </Badge>
                )}
              </div>
            </div>

            {/* Plans Grid */}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {plans.map((plan, index) => (
                <Card
                  key={plan.name}
                  className={`relative ${plan.popular ? "border-blue-500 shadow-lg scale-105" : ""}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                      <Badge className="bg-blue-600 text-white px-4 py-1">
                        <Star className="w-3 h-3 mr-1" />
                        Mais Popular
                      </Badge>
                    </div>
                  )}

                  <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-4">
                      {index === 0 && <Zap className="w-8 h-8 text-gray-600" />}
                      {index === 1 && <Crown className="w-8 h-8 text-blue-600" />}
                      {index === 2 && <Star className="w-8 h-8 text-purple-600" />}
                    </div>
                    <CardTitle className="text-2xl">{plan.name}</CardTitle>
                    <CardDescription className="text-sm">{plan.description}</CardDescription>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">R$ {plan.price.toFixed(2).replace(".", ",")}</span>
                      <span className="text-gray-500 ml-1">/{isAnnual ? "ano" : "mês"}</span>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <ul className="space-y-3 mb-6">
                      {plan.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-sm text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>

                    <Button variant={plan.buttonVariant} className="w-full" disabled={plan.name === "Free"}>
                      {plan.buttonText}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* FAQ Section */}
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl font-bold text-center mb-8">Perguntas Frequentes</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-2">O que inclui o Feed de Vagas Premium?</h3>
                  <p className="text-gray-600">
                    Acesso exclusivo a vagas de alta qualidade, possibilidade de postar seus próprios serviços, sistema
                    avançado de aplicações e propostas personalizadas.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Posso cancelar a qualquer momento?</h3>
                  <p className="text-gray-600">
                    Sim, você pode cancelar sua assinatura a qualquer momento. Não há taxas de cancelamento.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Há desconto para pagamento anual?</h3>
                  <p className="text-gray-600">
                    Sim! Pagando anualmente você economiza 2 meses e recebe desconto significativo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
