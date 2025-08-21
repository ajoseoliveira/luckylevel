"use client"

import { useState, useEffect } from "react"
import { PaymentConfirmation, type PaymentStatus } from "@/components/payment-confirmation"
import { PaymentStatusTracker } from "@/components/payment-status-tracker"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, RefreshCw } from "lucide-react"
import { useRouter, useSearchParams } from "next/navigation"

export default function PaymentStatusPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("pending")
  const [refreshing, setRefreshing] = useState(false)

  // Mock payment data - in real app this would come from API
  const paymentData = {
    amount: 2500,
    currency: "USDC",
    recipient: "0x1234567890123456789012345678901234567890",
    transactionHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    orderId: "transak_job_12345_deposit_1703123456",
    jobTitle: "E-commerce Website Development",
    paymentType: "deposit" as const,
  }

  const paymentSteps = [
    {
      id: "initiated",
      title: "Payment Initiated",
      description: "Payment request has been created",
      status: "completed" as const,
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
    },
    {
      id: "processing",
      title: "Processing Payment",
      description: "Payment is being processed through Transak",
      status: paymentStatus === "pending" ? "current" : ("completed" as const),
      timestamp: paymentStatus !== "pending" ? new Date(Date.now() - 240000) : undefined, // 4 minutes ago
    },
    {
      id: "sent",
      title: "Payment Sent",
      description: "Payment has been sent to the blockchain",
      status: paymentStatus === "sent" ? "current" : paymentStatus === "confirmed" ? "completed" : ("pending" as const),
      timestamp: paymentStatus === "confirmed" ? new Date(Date.now() - 120000) : undefined, // 2 minutes ago
    },
    {
      id: "confirmed",
      title: "Payment Confirmed",
      description: "Payment has been confirmed and funds are in escrow",
      status: paymentStatus === "confirmed" ? "completed" : ("pending" as const),
      timestamp: paymentStatus === "confirmed" ? new Date() : undefined,
    },
  ]

  useEffect(() => {
    // Simulate payment status progression
    const statusProgression: PaymentStatus[] = ["pending", "processing", "sent", "confirmed"]
    let currentIndex = 0

    const interval = setInterval(() => {
      if (currentIndex < statusProgression.length - 1) {
        currentIndex++
        setPaymentStatus(statusProgression[currentIndex])
      } else {
        clearInterval(interval)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setRefreshing(false)
  }

  const handleRetry = () => {
    setPaymentStatus("pending")
  }

  const handleClose = () => {
    router.push("/finance")
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Payment Status</h1>
          <p className="text-gray-600">Track your payment progress in real-time</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={refreshing}
          className="ml-auto bg-transparent"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Confirmation */}
        <div>
          <PaymentConfirmation
            status={paymentStatus}
            amount={paymentData.amount}
            currency={paymentData.currency}
            recipient={paymentData.recipient}
            transactionHash={paymentData.transactionHash}
            orderId={paymentData.orderId}
            jobTitle={paymentData.jobTitle}
            paymentType={paymentData.paymentType}
            onRetry={handleRetry}
            onClose={handleClose}
          />
        </div>

        {/* Payment Progress Tracker */}
        <div>
          <PaymentStatusTracker steps={paymentSteps} currentStep={paymentStatus} />
        </div>
      </div>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">What happens next?</CardTitle>
          <CardDescription>Understanding your payment journey</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="font-medium text-blue-800 mb-2">Escrow Protection</div>
              <p className="text-sm text-blue-700">
                Your funds are held securely in smart contract escrow until project completion
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="font-medium text-green-800 mb-2">Milestone Tracking</div>
              <p className="text-sm text-green-700">
                Payments are released automatically as project milestones are completed
              </p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="font-medium text-purple-800 mb-2">Dispute Resolution</div>
              <p className="text-sm text-purple-700">
                Built-in dispute resolution system protects both parties throughout the project
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
