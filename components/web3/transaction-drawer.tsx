"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import type { Transaction } from "@/lib/web3/hooks"
import { ExternalLink, Copy, CheckCircle } from "lucide-react"
import { format } from "date-fns"
import { useState } from "react"

interface TransactionDrawerProps {
  transaction: Transaction | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TransactionDrawer({ transaction, open, onOpenChange }: TransactionDrawerProps) {
  const [copiedHash, setCopiedHash] = useState(false)
  const [copiedOrderId, setCopiedOrderId] = useState(false)

  if (!transaction) return null

  const copyToClipboard = async (text: string, type: "hash" | "orderId") => {
    await navigator.clipboard.writeText(text)
    if (type === "hash") {
      setCopiedHash(true)
      setTimeout(() => setCopiedHash(false), 2000)
    } else {
      setCopiedOrderId(true)
      setTimeout(() => setCopiedOrderId(false), 2000)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "failed":
        return "bg-red-100 text-red-800"
      case "canceled":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle>Transaction Details</SheetTitle>
          <SheetDescription>View complete information about this transaction</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Status</span>
              <Badge variant="outline" className={getStatusColor(transaction.status)}>
                {transaction.status}
              </Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Type</span>
              <Badge variant="outline">{transaction.type}</Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Mode</span>
              <Badge variant="outline">{transaction.mode}</Badge>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Date</span>
              <span className="text-sm">{format(transaction.date, "PPpp")}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Amount</span>
              <span className="text-sm font-medium">${transaction.amount.toLocaleString()}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Asset</span>
              <span className="text-sm font-mono">{transaction.asset}</span>
            </div>
          </div>

          <Separator />

          {/* Transaction Specific Details */}
          {transaction.mode === "Transak" && transaction.orderId && (
            <div className="space-y-4">
              <h3 className="font-medium">Transak Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Partner Order ID</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 p-2 bg-gray-50 rounded text-sm font-mono break-all">
                      {transaction.orderId}
                    </code>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.orderId!, "orderId")}>
                      {copiedOrderId ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>

                {transaction.fiatCurrency && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Fiat Currency</span>
                    <span className="text-sm">{transaction.fiatCurrency}</span>
                  </div>
                )}

                {transaction.cryptoCurrency && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Crypto Currency</span>
                    <span className="text-sm">{transaction.cryptoCurrency}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {transaction.mode === "On-chain" && transaction.txHash && (
            <div className="space-y-4">
              <h3 className="font-medium">On-Chain Details</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-600">Transaction Hash</label>
                  <div className="flex items-center gap-2 mt-1">
                    <code className="flex-1 p-2 bg-gray-50 rounded text-sm font-mono break-all">
                      {transaction.txHash}
                    </code>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(transaction.txHash!, "hash")}>
                      {copiedHash ? <CheckCircle className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => window.open(`https://polygonscan.com/tx/${transaction.txHash}`, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View on Explorer
                </Button>
              </div>
            </div>
          )}

          <Separator />

          {/* Transaction ID */}
          <div>
            <label className="text-sm font-medium text-gray-600">Transaction ID</label>
            <code className="block mt-1 p-2 bg-gray-50 rounded text-sm font-mono break-all">{transaction.id}</code>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
