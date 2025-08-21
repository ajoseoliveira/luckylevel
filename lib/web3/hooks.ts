"use client"

import { useState, useEffect } from "react"

export function useWeb3() {
  const [address, setAddress] = useState<string>()
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [chainId, setChainId] = useState<number>(137) // Default to Polygon
  const [balance, setBalance] = useState<{ value: bigint; decimals: number; symbol: string }>()

  useEffect(() => {
    // Mock wallet connection state from localStorage
    const savedAddress = localStorage.getItem("wallet_address")
    const savedChainId = localStorage.getItem("wallet_chainId")

    if (savedAddress) {
      setAddress(savedAddress)
      setIsConnected(true)
      setBalance({
        value: BigInt("1000000000000000000"), // 1 ETH/MATIC
        decimals: 18,
        symbol: savedChainId === "56" ? "BNB" : "MATIC",
      })
    }

    if (savedChainId) {
      setChainId(Number.parseInt(savedChainId))
    }
  }, [])

  return {
    address,
    isConnected,
    isConnecting,
    chainId,
    balance,
  }
}

export interface Transaction {
  id: string
  date: Date
  type: "BUY" | "SELL" | "ESCROW" | "SWAP"
  mode: "Transak" | "On-chain"
  asset: string
  amount: number
  status: "pending" | "completed" | "failed" | "canceled"
  orderId?: string
  txHash?: string
  fiatCurrency?: string
  cryptoCurrency?: string
}

export function useTransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([])

  const addTransaction = (transaction: Omit<Transaction, "id" | "date">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date: new Date(),
    }
    setTransactions((prev) => [newTransaction, ...prev])
    return newTransaction.id
  }

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions((prev) => prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx)))
  }

  return {
    transactions,
    addTransaction,
    updateTransaction,
  }
}

export function useKYCStatus() {
  const [status, setStatus] = useState<"pending" | "review" | "approved" | "rejected">("pending")
  const [limits, setLimits] = useState({
    daily: 1000,
    monthly: 10000,
    used: 0,
  })

  return {
    status,
    limits,
    setStatus,
    setLimits,
  }
}
