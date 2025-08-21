"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getMultisigWallets } from "@/lib/web3/multisig"
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  Shield,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Users,
  AlertCircle,
  ExternalLink,
} from "lucide-react"
import { format } from "date-fns"
import Link from "next/link"
import { BackButton } from "@/components/back-button"

interface FinancialSummary {
  totalBalance: number
  escrowBalance: number
  pendingPayments: number
  monthlyVolume: number
  totalTransactions: number
  successRate: number
}

interface EscrowPosition {
  id: string
  jobTitle: string
  amount: number
  token: string
  status: "active" | "pending_release" | "completed"
  freelancer: string
  employer: string
  createdAt: Date
  releaseDate?: Date
}

export default function FinanceDashboard() {
  const address = "0x1234567890123456789012345678901234567890"
  const isConnected = true

  const [multisigWallets, setMultisigWallets] = useState(getMultisigWallets(address))
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d">("30d")

  // Mock financial data - in real app, this would come from APIs
  const [financialSummary, setFinancialSummary] = useState<FinancialSummary>({
    totalBalance: 12450.75,
    escrowBalance: 8200.0,
    pendingPayments: 3250.75,
    monthlyVolume: 45600.0,
    totalTransactions: 127,
    successRate: 98.4,
  })

  const [escrowPositions] = useState<EscrowPosition[]>([
    {
      id: "escrow_1",
      jobTitle: "E-commerce Website Development",
      amount: 2500,
      token: "USDC",
      status: "active",
      freelancer: "0xFreelancer123...456",
      employer: "0xEmployer789...012",
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      releaseDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    },
    {
      id: "escrow_2",
      jobTitle: "Mobile App UI/UX Design",
      amount: 1800,
      token: "USDT",
      status: "pending_release",
      freelancer: "0xDesigner456...789",
      employer: "0xClient123...456",
      createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
    },
    {
      id: "escrow_3",
      jobTitle: "Smart Contract Audit",
      amount: 3900,
      token: "DAI",
      status: "active",
      freelancer: "0xAuditor789...012",
      employer: "0xStartup345...678",
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      releaseDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    },
  ])

  // Mock recent transactions with enhanced data
  const recentTransactions = [
    {
      id: "tx_1",
      type: "ESCROW" as const,
      mode: "Transak" as const,
      amount: 2500,
      asset: "USDC",
      status: "completed" as const,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      jobTitle: "E-commerce Website",
      counterparty: "0xFreelancer123...456",
    },
    {
      id: "tx_2",
      type: "BUY" as const,
      mode: "Transak" as const,
      amount: 1000,
      asset: "USDT",
      status: "completed" as const,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    {
      id: "tx_3",
      type: "SELL" as const,
      mode: "Transak" as const,
      amount: 500,
      asset: "USDC",
      status: "completed" as const,
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-blue-100 text-blue-800"
      case "pending_release":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "BUY":
        return <ArrowDownRight className="h-4 w-4 text-green-600" />
      case "SELL":
        return <ArrowUpRight className="h-4 w-4 text-red-600" />
      case "ESCROW":
        return <Shield className="h-4 w-4 text-blue-600" />
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />
    }
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 md:space-y-8">
      <BackButton href="/dashboard" label="Back to Dashboard" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Financial Dashboard</h1>
          <p className="text-sm md:text-base text-gray-600">
            Complete overview of your financial activities and escrow positions
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/finance/payment-method">
            <Button className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800 w-full sm:w-auto">
              <CreditCard className="h-4 w-4 mr-2" />
              New Payment
            </Button>
          </Link>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">${financialSummary.totalBalance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="h-3 w-3 inline mr-1" />
              +12.5% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Escrow</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">${financialSummary.escrowBalance.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {escrowPositions.filter((p) => p.status === "active").length} active positions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">${financialSummary.pendingPayments.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {escrowPositions.filter((p) => p.status === "pending_release").length} awaiting release
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Volume</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">${financialSummary.monthlyVolume.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{financialSummary.totalTransactions} transactions</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4 md:space-y-6">
        <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 h-auto">
          <TabsTrigger value="overview" className="text-xs md:text-sm">
            Overview
          </TabsTrigger>
          <TabsTrigger value="escrow" className="text-xs md:text-sm">
            Escrow
          </TabsTrigger>
          <TabsTrigger value="transactions" className="text-xs md:text-sm">
            Transactions
          </TabsTrigger>
          <TabsTrigger value="multisig" className="text-xs md:text-sm">
            Multisig
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base md:text-lg">Recent Activity</CardTitle>
                <CardDescription className="text-sm">Your latest financial transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 md:space-y-4">
                  {recentTransactions.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
                        {getTransactionIcon(tx.type)}
                        <div className="min-w-0 flex-1">
                          <div className="font-medium text-sm truncate">{tx.jobTitle || `${tx.type} ${tx.asset}`}</div>
                          <div className="text-xs text-gray-500">
                            {format(tx.date, "MMM dd, yyyy")} • {tx.mode}
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-medium text-sm">${tx.amount.toLocaleString()}</div>
                        <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
                          {tx.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Link href="/finance/history">
                    <Button variant="outline" className="w-full bg-transparent text-sm">
                      View All Transactions
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base md:text-lg">Quick Actions</CardTitle>
                <CardDescription className="text-sm">Common financial operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2 md:gap-3">
                  <Link href="/finance/buy">
                    <Button
                      variant="outline"
                      className="w-full h-16 md:h-20 flex-col gap-1 md:gap-2 bg-transparent text-xs md:text-sm"
                    >
                      <TrendingDown className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
                      <span>Buy Crypto</span>
                    </Button>
                  </Link>
                  <Link href="/finance/sell">
                    <Button
                      variant="outline"
                      className="w-full h-16 md:h-20 flex-col gap-1 md:gap-2 bg-transparent text-xs md:text-sm"
                    >
                      <TrendingUp className="h-4 w-4 md:h-5 md:w-5 text-red-600" />
                      <span>Sell Crypto</span>
                    </Button>
                  </Link>
                  <Link href="/finance/escrow">
                    <Button
                      variant="outline"
                      className="w-full h-16 md:h-20 flex-col gap-1 md:gap-2 bg-transparent text-xs md:text-sm"
                    >
                      <Shield className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
                      <span>Create Escrow</span>
                    </Button>
                  </Link>
                  <Link href="/finance/multisig">
                    <Button
                      variant="outline"
                      className="w-full h-16 md:h-20 flex-col gap-1 md:gap-2 bg-transparent text-xs md:text-sm"
                    >
                      <Users className="h-4 w-4 md:h-5 md:w-5 text-purple-600" />
                      <span>Multisig</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Performance Metrics</CardTitle>
              <CardDescription className="text-sm">Your financial activity performance over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Success Rate</span>
                    <span className="font-medium">{financialSummary.successRate}%</span>
                  </div>
                  <Progress value={financialSummary.successRate} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Escrow Utilization</span>
                    <span className="font-medium">66%</span>
                  </div>
                  <Progress value={66} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Monthly Growth</span>
                    <span className="font-medium">+12.5%</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escrow" className="space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Escrow Positions</CardTitle>
              <CardDescription className="text-sm">Active and pending escrow contracts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {escrowPositions.map((position) => (
                  <div key={position.id} className="p-3 md:p-4 border rounded-lg space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium text-sm md:text-base truncate">{position.jobTitle}</h3>
                        <p className="text-xs md:text-sm text-gray-600">
                          {position.amount} {position.token} • Created {format(position.createdAt, "MMM dd, yyyy")}
                        </p>
                      </div>
                      <Badge variant="outline" className={`${getStatusColor(position.status)} text-xs flex-shrink-0`}>
                        {position.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-xs md:text-sm">
                      <div className="min-w-0">
                        <span className="text-gray-600">Freelancer:</span>
                        <div className="font-mono truncate">{position.freelancer}</div>
                      </div>
                      <div className="min-w-0">
                        <span className="text-gray-600">Employer:</span>
                        <div className="font-mono truncate">{position.employer}</div>
                      </div>
                    </div>
                    {position.releaseDate && (
                      <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600">
                        <Clock className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                        <span>Release date: {format(position.releaseDate, "MMM dd, yyyy")}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Transaction History</CardTitle>
              <CardDescription className="text-sm">Complete record of your financial activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTransactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-3 md:p-4 border rounded-lg gap-3">
                    <div className="flex items-center gap-3 md:gap-4 min-w-0 flex-1">
                      {getTransactionIcon(tx.type)}
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-sm md:text-base truncate">
                          {tx.jobTitle || `${tx.type} Transaction`}
                        </div>
                        <div className="text-xs md:text-sm text-gray-600">
                          {format(tx.date, "MMM dd, yyyy HH:mm")} • {tx.mode}
                        </div>
                        <div className="text-xs md:text-sm text-gray-500">{tx.asset}</div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-medium text-sm md:text-base">${tx.amount.toLocaleString()}</div>
                      <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">
                        {tx.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <Link href="/finance/history">
                  <Button variant="outline" className="w-full bg-transparent text-sm">
                    View Complete History
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="multisig" className="space-y-4 md:space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base md:text-lg">Multisig Wallets</CardTitle>
              <CardDescription className="text-sm">Enhanced security wallets with multiple signatures</CardDescription>
            </CardHeader>
            <CardContent>
              {multisigWallets.length > 0 ? (
                <div className="space-y-4">
                  {multisigWallets.map((wallet) => (
                    <div key={wallet.address} className="p-3 md:p-4 border rounded-lg">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium text-sm md:text-base">{wallet.name}</h3>
                          <p className="text-xs md:text-sm text-gray-600 font-mono truncate">
                            {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
                          </p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="font-medium text-sm md:text-base">
                            $
                            {Object.values(wallet.balance)
                              .reduce((sum, amount) => sum + amount, 0)
                              .toLocaleString()}
                          </div>
                          <div className="text-xs md:text-sm text-gray-600">
                            {wallet.threshold} of {wallet.owners.length} signatures
                          </div>
                        </div>
                      </div>
                      {wallet.pendingTransactions.length > 0 && (
                        <div className="flex items-center gap-2 text-xs md:text-sm text-yellow-600">
                          <AlertCircle className="h-3 w-3 md:h-4 md:w-4 flex-shrink-0" />
                          <span>{wallet.pendingTransactions.length} pending transactions</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 md:py-8">
                  <Users className="h-10 w-10 md:h-12 md:w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No Multisig Wallets</h3>
                  <p className="text-sm text-gray-500 mb-4">Create a multisig wallet for enhanced security</p>
                  <Link href="/finance/multisig">
                    <Button className="w-full sm:w-auto">Create Multisig Wallet</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
