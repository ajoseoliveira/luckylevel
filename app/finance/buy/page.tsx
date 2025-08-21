"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { PageHeader } from "@/components/web3/page-header"
import { AmountInput } from "@/components/web3/amount-input"
import { CurrencySelect } from "@/components/web3/currency-select"
import { useWeb3, useTransactionHistory } from "@/lib/web3/hooks"
import { openTransakBuy, type TransakBuyConfig } from "@/lib/web3/transak"
import { CreditCard, ArrowRight, CheckCircle, XCircle, Loader2, Info, Shield } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function BuyPage() {
  const { address, isConnected } = useWeb3()
  const { addTransaction, updateTransaction } = useTransactionHistory()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    amount: "",
    fiatCurrency: "USD",
    cryptoCurrency: "USDC",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [transactionStatus, setTransactionStatus] = useState<"idle" | "processing" | "success" | "error">("idle")

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Please enter a valid amount"
    }

    if (Number.parseFloat(formData.amount) < 10) {
      newErrors.amount = "Minimum amount is $10"
    }

    if (Number.parseFloat(formData.amount) > 10000) {
      newErrors.amount = "Maximum amount is $10,000"
    }

    if (!isConnected) {
      newErrors.wallet = "Please connect your wallet first"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsModalOpen(true)
    setIsProcessing(true)
    setTransactionStatus("processing")

    // Add transaction to history
    const txId = addTransaction({
      type: "BUY",
      mode: "Transak",
      asset: `${formData.fiatCurrency} → ${formData.cryptoCurrency}`,
      amount: Number.parseFloat(formData.amount),
      status: "pending",
      fiatCurrency: formData.fiatCurrency,
      cryptoCurrency: formData.cryptoCurrency,
    })

    try {
      const config: TransakBuyConfig = {
        amount: Number.parseFloat(formData.amount),
        fiatCurrency: formData.fiatCurrency,
        cryptoCurrency: formData.cryptoCurrency,
        walletAddress: address!,
      }

      const result = await openTransakBuy(config)

      if (result.status === "success") {
        setTransactionStatus("success")
        updateTransaction(txId, {
          status: "completed",
          orderId: result.orderId,
        })
        toast({
          title: "Purchase Successful",
          description: `Successfully purchased ${result.amount} ${result.asset}`,
        })
      } else {
        setTransactionStatus("error")
        updateTransaction(txId, {
          status: result.status === "canceled" ? "canceled" : "failed",
        })
        toast({
          title: "Purchase Failed",
          description: result.error || "Transaction was canceled or failed",
          variant: "destructive",
        })
      }
    } catch (error) {
      setTransactionStatus("error")
      updateTransaction(txId, { status: "failed" })
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const resetModal = () => {
    setIsModalOpen(false)
    setTransactionStatus("idle")
    setIsProcessing(false)
  }

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        icon={CreditCard}
        title="Comprar Cripto (On-Ramp)"
        subtitle="Purchase cryptocurrency using fiat currency through Transak"
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
        {/* Main Form */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Purchase Details</CardTitle>
              <CardDescription className="text-sm">Enter the amount and currencies for your purchase</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AmountInput
                  label="Amount to Spend"
                  value={formData.amount}
                  onChange={(value) => setFormData({ ...formData, amount: value })}
                  currency={formData.fiatCurrency}
                  placeholder="0.00"
                  error={errors.amount}
                />
                <CurrencySelect
                  label="Fiat Currency"
                  value={formData.fiatCurrency}
                  onChange={(value) => setFormData({ ...formData, fiatCurrency: value })}
                  type="fiat"
                />
              </div>

              <div className="flex items-center justify-center py-2">
                <div className="flex items-center gap-2 text-gray-500">
                  <ArrowRight className="h-4 w-4" />
                  <span className="text-sm">Convert to</span>
                </div>
              </div>

              <CurrencySelect
                label="Cryptocurrency to Receive"
                value={formData.cryptoCurrency}
                onChange={(value) => setFormData({ ...formData, cryptoCurrency: value })}
                type="crypto"
              />

              {!isConnected && (
                <div className="p-3 md:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <Info className="h-4 w-4 flex-shrink-0" />
                    <span className="text-sm font-medium">Wallet Required</span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">
                    Please connect your wallet to proceed with the purchase.
                  </p>
                </div>
              )}

              {address && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Receiving Address</label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg font-mono text-xs md:text-sm text-gray-800 break-all">
                    {address}
                  </div>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={!isConnected || isProcessing}
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Open Transak (BUY)"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Purchase Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">You pay</span>
                <span className="font-medium">
                  {formData.amount || "0"} {formData.fiatCurrency}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">You receive</span>
                <span className="font-medium">
                  ≈ {formData.amount || "0"} {formData.cryptoCurrency}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processing time</span>
                <span className="font-medium">5-10 minutes</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>KYC verified transactions</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Bank-grade security</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Regulatory compliance</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Supported Methods</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-xs">
                  Credit Card
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Debit Card
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Bank Transfer
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Apple Pay
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Google Pay
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transaction Modal */}
      <Dialog open={isModalOpen} onOpenChange={resetModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Transak Purchase</DialogTitle>
            <DialogDescription>Processing your cryptocurrency purchase</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8">
            {transactionStatus === "processing" && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-teal-500 mb-4" />
                <p className="text-center text-gray-600">
                  Opening Transak widget...
                  <br />
                  <span className="text-sm">Complete your purchase in the popup window</span>
                </p>
              </>
            )}
            {transactionStatus === "success" && (
              <>
                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                <p className="text-center text-gray-600">
                  Purchase completed successfully!
                  <br />
                  <span className="text-sm">Your crypto will arrive in your wallet shortly</span>
                </p>
              </>
            )}
            {transactionStatus === "error" && (
              <>
                <XCircle className="h-12 w-12 text-red-500 mb-4" />
                <p className="text-center text-gray-600">
                  Purchase failed or was canceled
                  <br />
                  <span className="text-sm">Please try again or contact support</span>
                </p>
              </>
            )}
          </div>
          {transactionStatus !== "processing" && (
            <Button onClick={resetModal} className="w-full">
              Close
            </Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
