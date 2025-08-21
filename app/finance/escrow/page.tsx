"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/components/web3/page-header"
import { AmountInput } from "@/components/web3/amount-input"
import { TokenSelect } from "@/components/web3/token-select"
import { JobSelect } from "@/components/web3/job-select"
import { useWeb3, useTransactionHistory } from "@/lib/web3/hooks"
import { openTransakBuy } from "@/lib/web3/transak"
import { GitCompareArrows, Shield, CreditCard, Wallet, CheckCircle, AlertTriangle, Loader2, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function EscrowPage() {
  const { address, isConnected, chainId } = useWeb3()
  const { addTransaction } = useTransactionHistory()
  const { toast } = useToast()

  const [formData, setFormData] = useState({
    jobId: "",
    amount: "",
    token: "USDC",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<"wallet" | "card">("wallet")

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.jobId) {
      newErrors.jobId = "Please select a job"
    }

    if (!formData.amount || Number.parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Please enter a valid amount"
    }

    if (Number.parseFloat(formData.amount) < 10) {
      newErrors.amount = "Minimum escrow amount is $10"
    }

    if (!isConnected && paymentMethod === "wallet") {
      newErrors.wallet = "Please connect your wallet first"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const calculateFees = () => {
    const amount = Number.parseFloat(formData.amount) || 0
    const platformFee = amount * 0.025 // 2.5%
    const networkFee = paymentMethod === "wallet" ? 2 : 0 // $2 for on-chain
    const total = amount + platformFee + networkFee

    return { platformFee, networkFee, total }
  }

  const handleWalletDeposit = async () => {
    if (!validateForm()) return

    setIsProcessing(true)

    try {
      // Simulate approve & deposit process
      await new Promise((resolve) => setTimeout(resolve, 3000))

      const txId = addTransaction({
        type: "ESCROW",
        mode: "On-chain",
        asset: `${formData.amount} ${formData.token}`,
        amount: Number.parseFloat(formData.amount),
        status: "completed",
        txHash: `0x${Math.random().toString(16).substr(2, 64)}`,
      })

      toast({
        title: "Escrow Deposit Successful",
        description: `Successfully deposited ${formData.amount} ${formData.token} to escrow`,
      })

      // Reset form
      setFormData({ jobId: "", amount: "", token: "USDC" })
    } catch (error) {
      toast({
        title: "Deposit Failed",
        description: "There was an error processing your deposit",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleCardPayment = async () => {
    if (!validateForm()) return

    setIsProcessing(true)

    try {
      const { total } = calculateFees()

      // Pre-fill Transak with exact amount needed
      const result = await openTransakBuy({
        amount: total,
        fiatCurrency: "USD",
        cryptoCurrency: formData.token,
        walletAddress: address || "0x...",
      })

      if (result.status === "success") {
        const txId = addTransaction({
          type: "ESCROW",
          mode: "Transak",
          asset: `${formData.amount} ${formData.token}`,
          amount: Number.parseFloat(formData.amount),
          status: "completed",
          orderId: result.orderId,
        })

        toast({
          title: "Payment Successful",
          description: `Successfully funded escrow via Transak`,
        })

        // Reset form
        setFormData({ jobId: "", amount: "", token: "USDC" })
      } else {
        toast({
          title: "Payment Failed",
          description: result.error || "Payment was canceled or failed",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const fees = calculateFees()
  const isPolygonOrBSC = chainId === 137 || chainId === 56

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <PageHeader
        icon={GitCompareArrows}
        title="Depositar em Escrow"
        subtitle="Secure job payments with smart contract escrow"
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
        {/* Main Form */}
        <div className="xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Escrow Details</CardTitle>
              <CardDescription className="text-sm">Set up secure payment for your job contract</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              <JobSelect
                label="Select Job"
                value={formData.jobId}
                onChange={(value) => setFormData({ ...formData, jobId: value })}
                error={errors.jobId}
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <AmountInput
                  label="Escrow Amount"
                  value={formData.amount}
                  onChange={(value) => setFormData({ ...formData, amount: value })}
                  currency="USD"
                  placeholder="0.00"
                  error={errors.amount}
                />
                <TokenSelect
                  label="Payment Token"
                  value={formData.token}
                  onChange={(value) => setFormData({ ...formData, token: value })}
                  error={errors.token}
                />
              </div>

              {!isConnected && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    Connect your wallet to use on-chain escrow, or pay with card via Transak.
                  </AlertDescription>
                </Alert>
              )}

              {isConnected && !isPolygonOrBSC && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    Please switch to Polygon or BSC network for optimal gas fees.
                  </AlertDescription>
                </Alert>
              )}

              {/* Payment Method Selection */}
              <div className="space-y-4">
                <h3 className="font-medium text-sm md:text-base">Payment Method</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 md:gap-4">
                  <Card
                    className={`cursor-pointer transition-colors ${
                      paymentMethod === "wallet" ? "ring-2 ring-teal-500 bg-teal-50" : "hover:bg-gray-50"
                    }`}
                    onClick={() => setPaymentMethod("wallet")}
                  >
                    <CardContent className="p-3 md:p-4">
                      <div className="flex items-center gap-3">
                        <Wallet className="h-4 w-4 md:h-5 md:w-5 text-teal-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <h4 className="font-medium text-sm md:text-base">Connected Wallet</h4>
                          <p className="text-xs md:text-sm text-gray-600">Use your existing crypto balance</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card
                    className={`cursor-pointer transition-colors ${
                      paymentMethod === "card" ? "ring-2 ring-blue-500 bg-blue-50" : "hover:bg-gray-50"
                    }`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CardContent className="p-3 md:p-4">
                      <div className="flex items-center gap-3">
                        <CreditCard className="h-4 w-4 md:h-5 md:w-5 text-blue-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <h4 className="font-medium text-sm md:text-base">Pay with Card</h4>
                          <p className="text-xs md:text-sm text-gray-600">Buy crypto and fund escrow</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {paymentMethod === "wallet" ? (
                  <Button
                    onClick={handleWalletDeposit}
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
                      "Approve & Deposit"
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleCardPayment}
                    disabled={isProcessing}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
                    size="lg"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Pay with Card (Transak)"
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 md:space-y-4">
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Escrow amount</span>
                  <span className="font-medium">${formData.amount || "0"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform fee (2.5%)</span>
                  <span className="font-medium">${fees.platformFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Network fee</span>
                  <span className="font-medium">${fees.networkFee.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>${fees.total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Escrow Protection
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Funds held in smart contract</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Released upon job completion</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Dispute resolution available</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span>Automatic refund if canceled</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Supported Networks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="bg-purple-50 text-purple-700 text-xs">
                  Polygon
                </Badge>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 text-xs">
                  BSC
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
