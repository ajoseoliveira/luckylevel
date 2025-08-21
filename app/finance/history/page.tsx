"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/web3/page-header"
import { TransactionRow } from "@/components/web3/transaction-row"
import { TransactionDrawer } from "@/components/web3/transaction-drawer"
import { useTransactionHistory, type Transaction } from "@/lib/web3/hooks"
import { History, Search, FileText, Download } from "lucide-react"

export default function HistoryPage() {
  const { transactions } = useTransactionHistory()
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilter, setActiveFilter] = useState("all")

  // Mock some transactions for demo
  const mockTransactions: Transaction[] = [
    {
      id: "tx_1",
      date: new Date(Date.now() - 86400000),
      type: "BUY",
      mode: "Transak",
      asset: "USD → USDC",
      amount: 500,
      status: "completed",
      orderId: "transak_buy_123456",
      fiatCurrency: "USD",
      cryptoCurrency: "USDC",
    },
    {
      id: "tx_2",
      date: new Date(Date.now() - 172800000),
      type: "ESCROW",
      mode: "On-chain",
      asset: "1000 USDC",
      amount: 1000,
      status: "completed",
      txHash: "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef",
    },
    {
      id: "tx_3",
      date: new Date(Date.now() - 259200000),
      type: "SWAP",
      mode: "On-chain",
      asset: "100 USDC → USDT",
      amount: 100,
      status: "completed",
      txHash: "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890",
    },
    {
      id: "tx_4",
      date: new Date(Date.now() - 345600000),
      type: "SELL",
      mode: "Transak",
      asset: "USDT → EUR",
      amount: 250,
      status: "pending",
      orderId: "transak_sell_789012",
      fiatCurrency: "EUR",
      cryptoCurrency: "USDT",
    },
  ]

  const allTransactions = [...transactions, ...mockTransactions]

  const filteredTransactions = allTransactions.filter((tx) => {
    const matchesSearch =
      tx.asset.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.status.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "transak" && tx.mode === "Transak") ||
      (activeFilter === "onchain" && tx.mode === "On-chain")

    return matchesSearch && matchesFilter
  })

  const handleViewDetails = (transaction: Transaction) => {
    setSelectedTransaction(transaction)
    setDrawerOpen(true)
  }

  const exportTransactions = () => {
    const csvContent = [
      ["Date", "Type", "Mode", "Asset", "Amount", "Status", "ID"].join(","),
      ...filteredTransactions.map((tx) =>
        [tx.date.toISOString().split("T")[0], tx.type, tx.mode, `"${tx.asset}"`, tx.amount, tx.status, tx.id].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "transactions.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        icon={History}
        title="Histórico de Transações"
        subtitle="View and manage all your financial transactions"
      />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Complete record of all your financial activities</CardDescription>
            </div>
            <Button onClick={exportTransactions} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Tabs value={activeFilter} onValueChange={setActiveFilter}>
              <TabsList>
                <TabsTrigger value="all">All Transactions</TabsTrigger>
                <TabsTrigger value="transak">Transak</TabsTrigger>
                <TabsTrigger value="onchain">On-chain</TabsTrigger>
              </TabsList>

              <TabsContent value={activeFilter} className="mt-4">
                {filteredTransactions.length > 0 ? (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Mode</TableHead>
                          <TableHead>Asset/Currency</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredTransactions.map((transaction) => (
                          <TransactionRow
                            key={transaction.id}
                            transaction={transaction}
                            onViewDetails={handleViewDetails}
                          />
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                    <p className="text-gray-500 mb-4">
                      {searchQuery || activeFilter !== "all"
                        ? "Try adjusting your search or filter criteria"
                        : "You haven't made any transactions yet"}
                    </p>
                    {!searchQuery && activeFilter === "all" && <Button variant="outline">Start Trading</Button>}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      <TransactionDrawer transaction={selectedTransaction} open={drawerOpen} onOpenChange={setDrawerOpen} />
    </div>
  )
}
