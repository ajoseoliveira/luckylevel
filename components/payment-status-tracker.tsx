"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Clock, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface PaymentStep {
  id: string
  title: string
  description: string
  status: "completed" | "current" | "pending"
  timestamp?: Date
}

interface PaymentStatusTrackerProps {
  steps: PaymentStep[]
  currentStep: string
}

export function PaymentStatusTracker({ steps, currentStep }: PaymentStatusTrackerProps) {
  const getStepIcon = (status: PaymentStep["status"]) => {
    switch (status) {
      case "completed":
        return CheckCircle
      case "current":
        return Loader2
      case "pending":
        return Clock
      default:
        return Clock
    }
  }

  const getStepColor = (status: PaymentStep["status"]) => {
    switch (status) {
      case "completed":
        return "text-green-600"
      case "current":
        return "text-blue-600"
      case "pending":
        return "text-gray-400"
      default:
        return "text-gray-400"
    }
  }

  const getStepBgColor = (status: PaymentStep["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100"
      case "current":
        return "bg-blue-100"
      case "pending":
        return "bg-gray-100"
      default:
        return "bg-gray-100"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Payment Progress</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {steps.map((step, index) => {
            const Icon = getStepIcon(step.status)
            const isLast = index === steps.length - 1

            return (
              <div key={step.id} className="relative">
                <div className="flex items-start gap-4">
                  {/* Step Icon */}
                  <div
                    className={cn(
                      "flex items-center justify-center w-8 h-8 rounded-full border-2 relative z-10",
                      getStepBgColor(step.status),
                      step.status === "completed" && "border-green-600",
                      step.status === "current" && "border-blue-600",
                      step.status === "pending" && "border-gray-300",
                    )}
                  >
                    <Icon
                      className={cn("h-4 w-4", getStepColor(step.status), step.status === "current" && "animate-spin")}
                    />
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 min-w-0 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <h4
                        className={cn(
                          "font-medium",
                          step.status === "completed" && "text-green-800",
                          step.status === "current" && "text-blue-800",
                          step.status === "pending" && "text-gray-500",
                        )}
                      >
                        {step.title}
                      </h4>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs",
                          step.status === "completed" && "border-green-200 text-green-700 bg-green-50",
                          step.status === "current" && "border-blue-200 text-blue-700 bg-blue-50",
                          step.status === "pending" && "border-gray-200 text-gray-500 bg-gray-50",
                        )}
                      >
                        {step.status === "completed" && "Completed"}
                        {step.status === "current" && "In Progress"}
                        {step.status === "pending" && "Pending"}
                      </Badge>
                    </div>
                    <p
                      className={cn(
                        "text-sm",
                        step.status === "completed" && "text-green-700",
                        step.status === "current" && "text-blue-700",
                        step.status === "pending" && "text-gray-500",
                      )}
                    >
                      {step.description}
                    </p>
                    {step.timestamp && <p className="text-xs text-gray-400 mt-1">{step.timestamp.toLocaleString()}</p>}
                  </div>
                </div>

                {/* Connecting Line */}
                {!isLast && (
                  <div
                    className={cn(
                      "absolute left-4 top-8 w-0.5 h-6 -translate-x-0.5",
                      step.status === "completed" ? "bg-green-300" : "bg-gray-200",
                    )}
                  />
                )}
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
