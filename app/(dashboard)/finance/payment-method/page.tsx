"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { CreditCard, Shield, Clock, CheckCircle, ArrowRight, Zap, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaymentMethodOption {
  id: "transak" | "multisig"
  name: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  features: string[]
  processingTime: string
  securityLevel: "standard" | "enhanced"
  recommended?: boolean
  comingSoon?: boolean
}

export default function PaymentMethodPage() {
  const router = useRouter()
  const [selectedMethod, setSelectedMethod] = useState<"transak" | "multisig" | null>(null)

  const paymentMethods: PaymentMethodOption[] = [
    {
      id: "transak",
      name: "Transak - Fast and Easy",
      description: "Quick cryptocurrency transactions with instant processing and user-friendly interface",
      icon: Zap,
      features: [
        "Instant processing (5-10 minutes)",
        "Credit/debit card support",
        "Bank transfer options",
        "KYC verified transactions",
        "24/7 customer support",
      ],
      processingTime: "5-10 minutes",
      securityLevel: "standard",
      recommended: true,
    },
    {
      id: "multisig",
      name: "Multisig - Enhanced Security",
      description: "Multi-signature smart contract for maximum security and transparency in high-value transactions",
      icon: Shield,
      features: [
        "Multi-signature approval required",
        "Smart contract escrow",
        "Transparent on-chain transactions",
        "Enhanced security protocols",
        "Dispute resolution mechanism",
      ],
      processingTime: "1-24 hours",
      securityLevel: "enhanced",
      comingSoon: false,
    },
  ]

  const handleMethodSelect = (methodId: "transak" | "multisig") => {
    setSelectedMethod(methodId)
  }

  const handleContinue = () => {
    if (!selectedMethod) return

    if (selectedMethod === "transak") {
      router.push("/finance/buy")
    } else {
      router.push("/finance/escrow")
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 bg-cyan-100 rounded-lg">
            <CreditCard className="h-6 w-6 text-cyan-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Secure Your Payment with Confidence</h1>
            <p className="text-gray-600">Choose the payment method that best fits your security needs and timeline</p>
          </div>
        </div>
      </div>

      {/* Method Selection */}
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Choose Your Payment Method</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {paymentMethods.map((method) => {
              const Icon = method.icon
              const isSelected = selectedMethod === method.id

              return (
                <Card
                  key={method.id}
                  className={cn(
                    "relative cursor-pointer transition-all duration-200 hover:shadow-lg",
                    isSelected && "ring-2 ring-cyan-500 shadow-lg",
                    method.comingSoon && "opacity-60 cursor-not-allowed",
                  )}
                  onClick={() => !method.comingSoon && handleMethodSelect(method.id)}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", method.id === "transak" ? "bg-blue-100" : "bg-slate-100")}>
                          <Icon
                            className={cn("h-6 w-6", method.id === "transak" ? "text-blue-600" : "text-slate-600")}
                          />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{method.name}</CardTitle>
                          {method.recommended && (
                            <Badge className="mt-1 bg-green-100 text-green-800 hover:bg-green-100">Recommended</Badge>
                          )}
                          {method.comingSoon && (
                            <Badge variant="secondary" className="mt-1">
                              Coming Soon
                            </Badge>
                          )}
                        </div>
                      </div>
                      {isSelected && <CheckCircle className="h-6 w-6 text-cyan-500" />}
                    </div>
                    <CardDescription className="text-sm leading-relaxed">{method.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Features */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Features:</h4>
                      <ul className="space-y-1">
                        {method.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                            <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Processing Time & Security */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-600">{method.processingTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-gray-400" />
                        <Badge
                          variant="outline"
                          className={cn(
                            method.securityLevel === "enhanced"
                              ? "border-amber-200 text-amber-700 bg-amber-50"
                              : "border-blue-200 text-blue-700 bg-blue-50",
                          )}
                        >
                          {method.securityLevel === "enhanced" ? "Enhanced Security" : "Standard Security"}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* Continue Button */}
        {selectedMethod && (
          <div className="flex justify-center pt-6">
            <Button
              onClick={handleContinue}
              size="lg"
              className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 px-8"
            >
              Continue with {paymentMethods.find((m) => m.id === selectedMethod)?.name.split(" - ")[0]}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Security Notice */}
        <Card className="bg-slate-50 border-slate-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-slate-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-slate-900 mb-1">Security First</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  All payment methods are secured with industry-standard encryption and compliance measures. Your funds
                  are protected throughout the entire transaction process with our escrow system.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
