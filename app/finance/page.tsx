"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CreditCard,
  TrendingUp,
  TrendingDown,
  Wallet,
  Shield,
  History,
  Settings,
  ArrowRight,
  DollarSign,
  Zap,
  Lock,
} from "lucide-react"
import Link from "next/link"

export default function FinancePage() {
  const [activeTab, setActiveTab] = useState("overview")

  const quickActions = [
    {
      title: "Buy Crypto",
      description: "Purchase cryptocurrency with fiat",
      icon: CreditCard,
      href: "/finance/buy",
      color: "bg-green-50 text-green-700 border-green-200",
      iconColor: "text-green-600",
    },
    {
      title: "Sell Crypto",
      description: "Convert crypto to fiat currency",
      icon: TrendingDown,
      href: "/finance/sell",
      color: "bg-orange-50 text-orange-700 border-orange-200",
      iconColor: "text-orange-600",
    },
    {
      title: "Connect Wallet",
      description: "Link your Web3 wallet",
      icon: Wallet,
      href: "/finance/wallet",
      color: "bg-blue-50 text-blue-700 border-blue-200",
      iconColor: "text-blue-600",
    },
    {
      title: "Escrow Services",
      description: "Secure job payments",
      icon: Shield,
      href: "/finance/escrow",
      color: "bg-purple-50 text-purple-700 border-purple-200",
      iconColor: "text-purple-600",
    },
  ]

  const features = [
    {
      title: "Multi-Chain Support",
      description: "Support for Polygon, BSC, and Ethereum networks",
      icon: Zap,
    },
    {
      title: "Secure Escrow",
      description: "Smart contract-based escrow for job payments",
      icon: Shield,
    },
    {
      title: "KYC Compliance",
      description: "Regulatory compliant identity verification",
      icon: Lock,
    },
    {
      title: "Multiple Payment Methods",
      description: "Credit cards, bank transfers, and crypto wallets",
      icon: CreditCard,
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
              <DollarSign className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Finance Hub</h1>
              <p className="text-gray-600">Manage your cryptocurrency and fiat transactions</p>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="buy-sell">Buy/Sell</TabsTrigger>
            <TabsTrigger value="escrow">Escrow</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Actions */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickActions.map((action) => {
                  const Icon = action.icon
                  return (
                    <Link key={action.title} href={action.href}>
                      <Card className={`cursor-pointer transition-all hover:shadow-lg ${action.color}`}>
                        <CardContent className="p-6">
                          <div className="flex items-center gap-3 mb-3">
                            <Icon className={`h-6 w-6 ${action.iconColor}`} />
                            <h3 className="font-semibold">{action.title}</h3>
                          </div>
                          <p className="text-sm opacity-80">{action.description}</p>
                          <ArrowRight className="h-4 w-4 mt-3 opacity-60" />
                        </CardContent>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Features */}
            <div>
              <h2 className="text-xl font-semibold mb-4">Platform Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {features.map((feature) => {
                  const Icon = feature.icon
                  return (
                    <Card key={feature.title}>
                      <CardContent className="p-6">
                        <div className="flex items-center gap-3 mb-3">
                          <Icon className="h-5 w-5 text-blue-600" />
                          <h3 className="font-semibold">{feature.title}</h3>
                        </div>
                        <p className="text-sm text-gray-600">{feature.description}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="buy-sell" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Buy Cryptocurrency
                  </CardTitle>
                  <CardDescription>
                    Purchase crypto using credit cards, bank transfers, or other fiat methods
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Processing Time:</span>
                      <span className="font-medium">5-10 minutes</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Supported Currencies:</span>
                      <span className="font-medium">USD, EUR, BRL</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Min Amount:</span>
                      <span className="font-medium">$10</span>
                    </div>
                  </div>
                  <Link href="/finance/buy">
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      Start Buying
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-orange-600" />
                    Sell Cryptocurrency
                  </CardTitle>
                  <CardDescription>Convert your crypto to fiat and withdraw to your bank account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Processing Time:</span>
                      <span className="font-medium">1-3 business days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Withdrawal Methods:</span>
                      <span className="font-medium">SEPA, PIX, ACH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Min Amount:</span>
                      <span className="font-medium">10 USDC</span>
                    </div>
                  </div>
                  <Link href="/finance/sell">
                    <Button className="w-full bg-orange-600 hover:bg-orange-700">
                      Start Selling
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="escrow" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-600" />
                  Escrow Services
                </CardTitle>
                <CardDescription>Secure job payments with smart contract escrow protection</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Shield className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h3 className="font-semibold mb-1">Secure</h3>
                    <p className="text-sm text-gray-600">Smart contract protection</p>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Zap className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h3 className="font-semibold mb-1">Fast</h3>
                    <p className="text-sm text-gray-600">Instant escrow setup</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Lock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <h3 className="font-semibold mb-1">Transparent</h3>
                    <p className="text-sm text-gray-600">On-chain verification</p>
                  </div>
                </div>
                <Link href="/finance/escrow">
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Create Escrow
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Link href="/finance/settings">
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Settings className="h-5 w-5" />
                      Payment Settings
                    </CardTitle>
                    <CardDescription>Manage payment preferences and bank accounts</CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link href="/finance/history">
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <History className="h-5 w-5" />
                      Transaction History
                    </CardTitle>
                    <CardDescription>View all your financial transactions</CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link href="/finance/kyc">
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      KYC & Limits
                    </CardTitle>
                    <CardDescription>Identity verification and transaction limits</CardDescription>
                  </CardHeader>
                </Card>
              </Link>

              <Link href="/finance/wallet">
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wallet className="h-5 w-5" />
                      Wallet Connection
                    </CardTitle>
                    <CardDescription>Connect and manage your Web3 wallets</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
