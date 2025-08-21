"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import type { Transaction } from "@/lib/web3/hooks"
import { ExternalLink, Eye } from "lucide-react"
import { format } from "date-fns"

interface TransactionRowProps {
  transaction: Transaction
  onViewDetails: (transaction: Transaction) => void
}

export function TransactionRow({ transaction, onViewDetails }: TransactionRowProps) {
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

  const getTypeColor = (type: string) => {
    switch (type) {
      case "BUY":
        return "bg-green-100 text-green-800"
      case "SELL":
        return "bg-orange-100 text-orange-800"
      case "ESCROW":
        return "bg-blue-100 text-blue-800"
      case "SWAP":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <TableRow className="hover:bg-gray-50">
      <TableCell className="font-medium">{format(transaction.date, "MMM dd, yyyy")}</TableCell>
      <TableCell>
        <Badge variant="outline" className={getTypeColor(transaction.type)}>
          {transaction.type}
        </Badge>
      </TableCell>
      <TableCell>
        <Badge
          variant="outline"
          className={transaction.mode === "Transak" ? "bg-blue-50 text-blue-700" : "bg-gray-50 text-gray-700"}
        >
          {transaction.mode}
        </Badge>
      </TableCell>
      <TableCell className="font-mono text-sm">{transaction.asset}</TableCell>
      <TableCell className="font-medium">${transaction.amount.toLocaleString()}</TableCell>
      <TableCell>
        <Badge variant="outline" className={getStatusColor(transaction.status)}>
          {transaction.status}
        </Badge>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => onViewDetails(transaction)}>
            <Eye className="h-4 w-4" />
          </Button>
          {transaction.txHash && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(`https://polygonscan.com/tx/${transaction.txHash}`, "_blank")}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          )}
        </div>
      </TableCell>
    </TableRow>
  )
}
