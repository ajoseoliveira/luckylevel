"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, Lock } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaymentMethodCardProps {
  method: {
    id: string
    name: string
    description: string
    icon: React.ComponentType<{ className?: string }>
    features: string[]
    processingTime: string
    securityLevel: "standard" | "enhanced"
    recommended?: boolean
    comingSoon?: boolean
  }
  isSelected: boolean
  onSelect: () => void
}

export function PaymentMethodCard({ method, isSelected, onSelect }: PaymentMethodCardProps) {
  const Icon = method.icon

  return (
    <Card
      className={cn(
        "relative cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-[1.02]",
        isSelected && "ring-2 ring-cyan-500 shadow-lg scale-[1.02]",
        method.comingSoon && "opacity-60 cursor-not-allowed hover:scale-100",
      )}
      onClick={() => !method.comingSoon && onSelect()}
    >
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "p-2 rounded-lg transition-colors",
                method.id === "transak" ? "bg-blue-100" : "bg-slate-100",
                isSelected && "bg-cyan-100",
              )}
            >
              <Icon
                className={cn(
                  "h-6 w-6 transition-colors",
                  method.id === "transak" ? "text-blue-600" : "text-slate-600",
                  isSelected && "text-cyan-600",
                )}
              />
            </div>
            <div>
              <CardTitle className="text-lg">{method.name}</CardTitle>
              <div className="flex gap-2 mt-1">
                {method.recommended && (
                  <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Recommended</Badge>
                )}
                {method.comingSoon && <Badge variant="secondary">Coming Soon</Badge>}
              </div>
            </div>
          </div>
          {isSelected && <CheckCircle className="h-6 w-6 text-cyan-500" />}
        </div>
        <CardDescription className="text-sm leading-relaxed mt-2">{method.description}</CardDescription>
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
}
