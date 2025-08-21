"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PageHeader } from "@/components/web3/page-header"
import { AmountInput } from "@/components/web3/amount-input"
import { CurrencySelect } from "@/components/web3/currency-select"
import { useWeb3, useTransactionHistory } from "@/lib/web3/hooks"
import { openTransakSell, type TransakSellConfig } from "@/lib/web3/transak"
import { TrendingDown, ArrowRight, CheckCircle, XCircle, Loader2, Info, AlertTriangle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SellPage() {
  const { address, isConnected } = useWeb3()
  const { addTransaction, updateTransaction } = useTransactionHistory()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    amount: "",
    cryptoCurrency: "USDC",
    fiatCurrency: "USD",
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
      newErrors.amount = "Minimum amount is 10 USDC"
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
      type: "SELL",
      mode: "Transak",
      asset: `${formData.cryptoCurrency} → ${formData.fiatCurrency}`,
      amount: Number.parseFloat(formData.amount),
      status: "pending",
      fiatCurrency: formData.fiatCurrency,
      cryptoCurrency: formData.cryptoCurrency,
    })

    try {
      const config: TransakSellConfig = {
        amount: Number.parseFloat(formData.amount),
        cryptoCurrency: formData.cryptoCurrency,
        fiatCurrency: formData.fiatCurrency,
        walletAddress: address!,
      }

      const result = await openTransakSell(config)

      if (result.status === "success") {
        setTransactionStatus("success")
        updateTransaction(txId, {
          status: "completed",
          orderId: result.orderId,
        })
        toast({
          title: "Sale Successful",
          description: `Successfully sold ${formData.amount} ${formData.cryptoCurrency}`,
        })
      } else {
        setTransactionStatus("error")
        updateTransaction(txId, {
          status: result.status === "canceled" ? "canceled" : "failed",
        })
        toast({
          title: "Sale Failed",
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

  const getWithdrawalMethod = (currency: string) => {
    switch (currency) {
      case "EUR":
        return "SEPA Bank Transfer"
      case "BRL":
        return "PIX"
      case "USD":
      default:
        return "ACH Bank Transfer"
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader
        icon={TrendingDown}
        title="Vender Cripto (Off-Ramp)"
        subtitle="Sell cryptocurrency and receive fiat currency through Transak"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Sale Details</CardTitle>
              <CardDescription>Enter the amount and currencies for your sale</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AmountInput
                  label="Amount to Sell"
                  value={formData.amount}
                  onChange={(value) => setFormData({ ...formData, amount: value })}
                  currency={formData.cryptoCurrency}
                  placeholder="0.00"
                  error={errors.amount}
                />
                <CurrencySelect
                  label="Cryptocurrency to Sell"
                  value={formData.cryptoCurrency}
                  onChange={(value) => setFormData({ ...formData, cryptoCurrency: value })}
                  type="crypto"
                />
              </div>

              <div className="flex items-center justify-center py-2">
                <div className="flex items-center gap-2 text-gray-500">
                  <ArrowRight className="h-4 w-4" />
                  <span className="text-sm">Convert to</span>
                </div>
              </div>

              <CurrencySelect
                label="Fiat Currency to Receive"
                value={formData.fiatCurrency}
                onChange={(value) => setFormData({ ...formData, fiatCurrency: value })}
                type="fiat"
              />

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Withdrawal Method:</strong> {getWithdrawalMethod(formData.fiatCurrency)}
                  <br />
                  Make sure you have a verified bank account for receiving funds.
                </AlertDescription>
              </Alert>

              {!isConnected && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <Info className="h-4 w-4" />
                    <span className="text-sm font-medium">Wallet Required</span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">Please connect your wallet to proceed with the sale.</p>
                </div>
              )}

              {address && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Selling From Address</label>
                  <div className="mt-1 p-3 bg-gray-50 rounded-lg font-mono text-sm text-gray-800 break-all">
                    {address}
                  </div>
                </div>
              )}

              <Button
                onClick={handleSubmit}
                disabled={!isConnected || isProcessing}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Open Transak (SELL)"
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sale Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">You sell</span>
                <span className="font-medium">
                  {formData.amount || "0"} {formData.cryptoCurrency}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">You receive</span>
                <span className="font-medium">
                  ≈ {formData.amount || "0"} {formData.fiatCurrency}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Processing time</span>
                <span className="font-medium">1-3 business days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Withdrawal method</span>
                <span className="font-medium text-xs">{getWithdrawalMethod(formData.fiatCurrency)}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Completed KYC verification</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Verified bank account</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Sufficient crypto balance</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Withdrawal Methods</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Badge variant="outline">SEPA (EUR)</Badge>
                <Badge variant="outline">PIX (BRL)</Badge>
                <Badge variant="outline">ACH (USD)</Badge>
                <Badge variant="outline">Wire Transfer</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transaction Modal */}
      <Dialog open={isModalOpen} onOpenChange={resetModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Transak Sale</DialogTitle>
            <DialogDescription>Processing your cryptocurrency sale</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-8">
            {transactionStatus === "processing" && (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-orange-500 mb-4" />
                <p className="text-center text-gray-600">
                  Opening Transak widget...
                  <br />
                  <span className="text-sm">Complete your sale in the popup window</span>
                </p>
              </>
            )}
            {transactionStatus === "success" && (
              <>
                <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
                <p className="text-center text-gray-600">
                  Sale completed successfully!
                  <br />
                  <span className="text-sm">Funds will be transferred to your bank account</span>
                </p>
              </>
            )}
            {transactionStatus === "error" && (
              <>
                <XCircle className="h-12 w-12 text-red-500 mb-4" />
                <p className="text-center text-gray-600">
                  Sale failed or was canceled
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
