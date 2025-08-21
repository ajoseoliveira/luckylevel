"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import type { MultisigWallet, MultisigTransaction } from "@/lib/web3/multisig"
import { Shield, Users, Clock, CheckCircle, XCircle, AlertTriangle, ExternalLink } from "lucide-react"
import { format } from "date-fns"

interface MultisigWalletCardProps {
  wallet: MultisigWallet
  currentUserAddress?: string
  onViewDetails: (wallet: MultisigWallet) => void
  onProposeTransaction: (wallet: MultisigWallet) => void
}

export function MultisigWalletCard({
  wallet,
  currentUserAddress,
  onViewDetails,
  onProposeTransaction,
}: MultisigWalletCardProps) {
  const totalBalance = Object.values(wallet.balance).reduce((sum, amount) => sum + amount, 0)
  const pendingCount = wallet.pendingTransactions.filter((tx) => tx.status === "pending").length
  const isOwner = currentUserAddress && wallet.owners.includes(currentUserAddress)

  const getTransactionStatusIcon = (transaction: MultisigTransaction) => {
    switch (transaction.status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "executed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "expired":
        return <AlertTriangle className="h-4 w-4 text-gray-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getConfirmationProgress = (transaction: MultisigTransaction) => {
    return (transaction.confirmations.length / transaction.threshold) * 100
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 rounded-lg">
              <Shield className="h-5 w-5 text-slate-600" />
            </div>
            <div>
              <CardTitle className="text-lg">{wallet.name}</CardTitle>
              <CardDescription className="font-mono text-xs">
                {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
              </CardDescription>
            </div>
          </div>
          {isOwner && (
            <Badge variant="secondary" className="bg-cyan-100 text-cyan-800">
              Owner
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Wallet Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="flex items-center gap-2 text-gray-600 mb-1">
              <Users className="h-4 w-4" />
              <span>Signers</span>
            </div>
            <div className="font-medium">
              {wallet.threshold} of {wallet.owners.length} required
            </div>
          </div>
          <div>
            <div className="text-gray-600 mb-1">Total Balance</div>
            <div className="font-medium">${totalBalance.toLocaleString()}</div>
          </div>
        </div>

        {/* Balance Breakdown */}
        {totalBalance > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-medium text-gray-700">Token Balances</div>
            <div className="space-y-1">
              {Object.entries(wallet.balance)
                .filter(([, amount]) => amount > 0)
                .map(([token, amount]) => (
                  <div key={token} className="flex justify-between text-sm">
                    <span className="text-gray-600">{token}</span>
                    <span className="font-medium">{amount.toLocaleString()}</span>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Pending Transactions */}
        {pendingCount > 0 && (
          <>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Pending Transactions</span>
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                  {pendingCount}
                </Badge>
              </div>

              <div className="space-y-2 max-h-32 overflow-y-auto">
                {wallet.pendingTransactions
                  .filter((tx) => tx.status === "pending")
                  .slice(0, 3)
                  .map((transaction) => (
                    <div key={transaction.id} className="p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {getTransactionStatusIcon(transaction)}
                          <span className="text-sm font-medium">
                            {transaction.value} {transaction.token}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">{format(transaction.createdAt, "MMM dd")}</span>
                      </div>
                      <div className="text-xs text-gray-600 mb-2">{transaction.description}</div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Confirmations</span>
                          <span>
                            {transaction.confirmations.length}/{transaction.threshold}
                          </span>
                        </div>
                        <Progress value={getConfirmationProgress(transaction)} className="h-1" />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" size="sm" onClick={() => onViewDetails(wallet)} className="flex-1">
            <ExternalLink className="h-4 w-4 mr-2" />
            View Details
          </Button>
          {isOwner && (
            <Button
              size="sm"
              onClick={() => onProposeTransaction(wallet)}
              className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800"
            >
              Propose Transaction
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
