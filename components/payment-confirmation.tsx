"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Loader2,
  ArrowRight,
  Copy,
  ExternalLink,
  Shield,
  CreditCard,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"

export type PaymentStatus = "pending" | "processing" | "sent" | "confirmed" | "failed" | "canceled"

interface PaymentConfirmationProps {
  status: PaymentStatus
  amount: number
  currency: string
  recipient?: string
  transactionHash?: string
  orderId?: string
  estimatedTime?: number
  onRetry?: () => void
  onClose?: () => void
  jobTitle?: string
  paymentType?: "deposit" | "milestone" | "final" | "escrow"
}

export function PaymentConfirmation({
  status,
  amount,
  currency,
  recipient,
  transactionHash,
  orderId,
  estimatedTime = 300,
  onRetry,
  onClose,
  jobTitle,
  paymentType = "deposit",
}: PaymentConfirmationProps) {
  const { toast } = useToast()
  const [progress, setProgress] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(estimatedTime)

  useEffect(() => {
    if (status === "processing" || status === "sent") {
      const interval = setInterval(() => {
        setProgress((prev) => {
          const increment = 100 / (estimatedTime / 1000)
          return Math.min(prev + increment, 95)
        })
        setTimeRemaining((prev) => Math.max(prev - 1, 0))
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [status, estimatedTime])

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    toast({
      title: "Copied to clipboard",
      description: "Transaction details copied successfully",
    })
  }

  const getStatusConfig = () => {
    switch (status) {
      case "pending":
        return {
          icon: Clock,
          title: "Payment Pending",
          description: "Your payment is being prepared",
          color: "text-yellow-600",
          bgColor: "bg-yellow-50",
          borderColor: "border-yellow-200",
        }
      case "processing":
        return {
          icon: Loader2,
          title: "Processing Payment",
          description: "Your payment is being processed",
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          borderColor: "border-blue-200",
        }
      case "sent":
        return {
          icon: ArrowRight,
          title: "Payment Sent",
          description: "Your payment has been sent and is awaiting confirmation",
          color: "text-cyan-600",
          bgColor: "bg-cyan-50",
          borderColor: "border-cyan-200",
        }
      case "confirmed":
        return {
          icon: CheckCircle,
          title: "Payment Confirmed",
          description: "Your payment has been successfully confirmed",
          color: "text-green-600",
          bgColor: "bg-green-50",
          borderColor: "border-green-200",
        }
      case "failed":
        return {
          icon: XCircle,
          title: "Payment Failed",
          description: "There was an issue processing your payment",
          color: "text-red-600",
          bgColor: "bg-red-50",
          borderColor: "border-red-200",
        }
      case "canceled":
        return {
          icon: AlertTriangle,
          title: "Payment Canceled",
          description: "The payment was canceled",
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
        }
      default:
        return {
          icon: Clock,
          title: "Payment Status",
          description: "Checking payment status",
          color: "text-gray-600",
          bgColor: "bg-gray-50",
          borderColor: "border-gray-200",
        }
    }
  }

  const config = getStatusConfig()
  const Icon = config.icon

  const getPaymentTypeLabel = () => {
    switch (paymentType) {
      case "deposit":
        return "Project Deposit"
      case "milestone":
        return "Milestone Payment"
      case "final":
        return "Final Payment"
      case "escrow":
        return "Escrow Deposit"
      default:
        return "Payment"
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`
  }

  return (
    <Card className={cn("w-full max-w-md mx-auto", config.borderColor, config.bgColor)}>
      <CardHeader className="text-center pb-4">
        <div className="flex justify-center mb-4">
          <div className={cn("p-3 rounded-full", config.bgColor)}>
            <Icon className={cn("h-8 w-8", config.color, status === "processing" && "animate-spin")} />
          </div>
        </div>
        <CardTitle className={cn("text-xl", config.color)}>{config.title}</CardTitle>
        <CardDescription>{config.description}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Payment Details */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Amount</span>
            <span className="font-semibold">
              {amount} {currency}
            </span>
          </div>

          {jobTitle && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Project</span>
              <span className="font-medium text-sm">{jobTitle}</span>
            </div>
          )}

          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Type</span>
            <Badge variant="outline" className={cn("text-xs", config.color)}>
              {getPaymentTypeLabel()}
            </Badge>
          </div>

          {recipient && (
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Recipient</span>
              <span className="font-mono text-xs">
                {recipient.slice(0, 6)}...{recipient.slice(-4)}
              </span>
            </div>
          )}
        </div>

        <Separator />

        {/* Progress Bar for Processing States */}
        {(status === "processing" || status === "sent") && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Progress</span>
              <span className={config.color}>{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            {timeRemaining > 0 && (
              <div className="text-center text-sm text-gray-500">
                Estimated time remaining: {formatTime(timeRemaining)}
              </div>
            )}
          </div>
        )}

        {/* Transaction Details */}
        {(transactionHash || orderId) && (
          <div className="space-y-3">
            {transactionHash && (
              <div className="space-y-2">
                <span className="text-sm text-gray-600">Transaction Hash</span>
                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <span className="font-mono text-xs flex-1 truncate">{transactionHash}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(transactionHash)}
                    className="h-6 w-6 p-0"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.open(`https://polygonscan.com/tx/${transactionHash}`, "_blank")}
                    className="h-6 w-6 p-0"
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}

            {orderId && (
              <div className="space-y-2">
                <span className="text-sm text-gray-600">Order ID</span>
                <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                  <span className="font-mono text-xs flex-1 truncate">{orderId}</span>
                  <Button variant="ghost" size="sm" onClick={() => copyToClipboard(orderId)} className="h-6 w-6 p-0">
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Security Notice */}
        {status === "confirmed" && (
          <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
            <Shield className="h-4 w-4 text-green-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-green-800">Payment Secured</p>
              <p className="text-green-700">
                Your funds are now safely held in escrow and will be released upon project completion.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {status === "failed" && onRetry && (
            <Button onClick={onRetry} className="w-full bg-transparent" variant="outline">
              <CreditCard className="mr-2 h-4 w-4" />
              Try Again
            </Button>
          )}

          {(status === "confirmed" || status === "failed" || status === "canceled") && onClose && (
            <Button onClick={onClose} className="w-full">
              {status === "confirmed" ? "Continue" : "Close"}
            </Button>
          )}

          {status === "processing" && (
            <div className="text-center text-sm text-gray-500">Please do not close this window while processing...</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
