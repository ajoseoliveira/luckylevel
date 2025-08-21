"use client"

import type { Transaction } from "./hooks"

// Mock transaction storage - in a real app this would be connected to a database
const transactionStore: Transaction[] = []

export function updateTransaction(id: string, updates: Partial<Transaction>) {
  const index = transactionStore.findIndex((tx) => tx.id === id)
  if (index !== -1) {
    transactionStore[index] = { ...transactionStore[index], ...updates }
  }
}

export function addTransaction(transaction: Omit<Transaction, "id" | "date">): string {
  const newTransaction: Transaction = {
    ...transaction,
    id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    date: new Date(),
  }
  transactionStore.push(newTransaction)
  return newTransaction.id
}

export function getTransactions(): Transaction[] {
  return [...transactionStore]
}

export function getTransactionById(id: string): Transaction | undefined {
  return transactionStore.find((tx) => tx.id === id)
}
