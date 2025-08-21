"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Progress } from "@/components/ui/progress"
import { AmountInput } from "@/components/web3/amount-input"
import { CurrencySelect } from "@/components/web3/currency-select"
import {
  openTransakJobPayment,
  calculateTransakFees,
  getEstimatedReceiveAmount,
  type TransakBuyConfig,
  type TransakResult,
} from "@/lib/web3/transak"
import { CreditCard, CheckCircle, XCircle, Loader2, Info, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface TransakPaymentWidgetProps {
  jobId: string
  jobTitle: string
  freelancerAddress: string
  employerAddress: string
  paymentType: "deposit" | "milestone" | "final"
  suggestedAmount?: number
  onSuccess?: (result: TransakResult) => void
  onError?: (error: string) => void
}

export function TransakPaymentWidget({
  jobId,
  jobTitle,
  freelancerAddress,
  employerAddress,
  paymentType,
  suggestedAmount = 0,
  onSuccess,
  onError,
}: TransakPaymentWidgetProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    amount: suggestedAmount.toString(),
    fiatCurrency: "USD",
    cryptoCurrency: "USDC",
  })
  const [isProcessing, setIsProcessing] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [transactionStatus, setTransactionStatus] = useState<"processing" | "success" | "error">("processing")
  const [result, setResult] = useState<TransakResult | null>(null)

  const fees = calculateTransakFees(Number.parseFloat(formData.amount) || 0, "job")
  const estimatedReceive = getEstimatedReceiveAmount(
    Number.parseFloat(formData.amount) || 0,
    formData.fiatCurrency,
    formData.cryptoCurrency,
  )

  const handlePayment = async () => {
    if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)
    setShowModal(true)
    setTransactionStatus("processing")

    try {
      const config: TransakBuyConfig & {
        jobTitle: string
        freelancerAddress: string
        employerAddress: string
      } = {
        amount: Number.parseFloat(formData.amount),
        fiatCurrency: formData.fiatCurrency,
        cryptoCurrency: formData.cryptoCurrency,
        walletAddress: employerAddress,
        jobId,
        paymentType,
        jobTitle,
        freelancerAddress,
        employerAddress,
        metadata: {
          jobId,
          jobTitle,
          paymentType,
          timestamp: Date.now(),
        },
      }

      const paymentResult = await openTransakJobPayment(config)
      setResult(paymentResult)

      if (paymentResult.status === "success") {
        setTransactionStatus("success")
        onSuccess?.(paymentResult)
        toast({
          title: "Payment Successful",
          description: `Successfully processed ${paymentType} payment for ${jobTitle}`,
        })
      } else {
        setTransactionStatus("error")
        onError?.(paymentResult.error || "Payment failed")
        toast({
          title: "Payment Failed",
          description: paymentResult.error || "Transaction was canceled or failed",
          variant: "destructive",
        })
      }
    } catch (error) {
      setTransactionStatus("error")
      onError?.("An unexpected error occurred")
      toast({
        title: "Error",
        description: "An unexpected error occurred during payment",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const getPaymentTypeLabel = () => {
    switch (paymentType) {
      case "deposit":
        return "Project Deposit"
      case "milestone":
        return "Milestone Payment"
      case "final":
        return "Final Payment"
      default:
        return "Payment"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-cyan-600" />
            {getPaymentTypeLabel()}
          </CardTitle>
          <CardDescription>Secure payment processing for "{jobTitle}" using Transak</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Payment Form */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AmountInput
              label="Payment Amount"
              value={formData.amount}
              onChange={(value) => setFormData({ ...formData, amount: value })}
              currency={formData.fiatCurrency}
              placeholder="0.00"
            />
            <CurrencySelect
              label="Pay With"
              value={formData.fiatCurrency}
              onChange={(value) => setFormData({ ...formData, fiatCurrency: value })}
              type="fiat"
            />
          </div>

          <CurrencySelect
            label="Receive Cryptocurrency"
            value={formData.cryptoCurrency}
            onChange={(value) => setFormData({ ...formData, cryptoCurrency: value })}
            type="crypto"
          />

          {/* Payment Summary */}
          <div className="p-4 bg-slate-50 rounded-lg space-y-3">
            <h4 className="font-medium text-slate-900">Payment Summary</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Amount to pay</span>
                <span className="font-medium">
                  {formData.amount || "0"} {formData.fiatCurrency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Transak fee</span>
                <span className="font-medium">
                  {fees.transak.toFixed(2)} {formData.fiatCurrency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Network fee</span>
                <span className="font-medium">
                  {fees.network.toFixed(2)} {formData.fiatCurrency}
                </span>
              </div>
              <div className="border-t pt-2 flex justify-between font-medium">
                <span>You'll receive</span>
                <span>
                  ≈ {estimatedReceive.toFixed(4)} {formData.cryptoCurrency}
                </span>
              </div>
            </div>
          </div>

          {/* Job Information */}
          <div className="p-4 bg-cyan-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Info className="h-4 w-4 text-cyan-600" />
              <span className="font-medium text-cyan-900">Job Details</span>
            </div>
            <div className="space-y-1 text-sm text-cyan-800">
              <div>Project: {jobTitle}</div>
              <div>Payment Type: {getPaymentTypeLabel()}</div>
              <div>
                Freelancer: {freelancerAddress.slice(0, 6)}...{freelancerAddress.slice(-4)}
              </div>
            </div>
          </div>

          <Button
            onClick={handlePayment}
            disabled={isProcessing || !formData.amount}
            className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800"
            size="lg"
          >
            {isProcessing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Shield className="mr-2 h-4 w-4" />
                Pay with Transak
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Transaction Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Processing Payment</DialogTitle>
            <DialogDescription>
              {getPaymentTypeLabel()} for {jobTitle}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center justify-center py-8">
            {transactionStatus === "processing" && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-cyan-500 mb-4" />
                <p className="text-center text-gray-600 mb-4">Opening Transak payment widget...</p>
                <Progress value={66} className="w-full" />
                <p className="text-xs text-gray-500 mt-2">Complete your payment in the popup window</p>
              </>
            )}

            {transactionStatus === "success" && result && (
              <>
                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                <p className="text-center text-gray-600 mb-4">Payment completed successfully!</p>
                <div className="w-full space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Order ID:</span>
                    <span className="font-mono">{result.orderId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Amount:</span>
                    <span>
                      {result.amount} {result.asset}
                    </span>
                  </div>
                  {result.estimatedTime && (
                    <div className="flex justify-between">
                      <span>ETA:</span>
                      <span>{Math.round(result.estimatedTime / 60)} minutes</span>
                    </div>
                  )}
                </div>
              </>
            )}

            {transactionStatus === "error" && (
              <>
                <XCircle className="h-12 w-12 text-red-500 mb-4" />
                <p className="text-center text-gray-600">Payment failed or was canceled</p>
                <p className="text-xs text-gray-500 mt-2">Please try again or contact support</p>
              </>
            )}
          </div>

          {transactionStatus !== "processing" && (
            <Button onClick={() => setShowModal(false)} className="w-full">
              Close
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
