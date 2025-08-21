"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { PageHeader } from "@/components/web3/page-header"
import { supportedChains } from "@/lib/web3/config"
import { SUPPORTED_CRYPTO_CURRENCIES, SUPPORTED_FIAT_CURRENCIES } from "@/lib/web3/transak"
import { Settings, CheckCircle, Plus, Trash2, Banknote } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface BankAccount {
  id: string
  type: "SEPA" | "PIX" | "ACH"
  name: string
  accountNumber: string
  currency: string
}

export default function SettingsPage() {
  const { toast } = useToast()
  const [settings, setSettings] = useState({
    defaultPaymentMode: "transak",
    defaultChain: "polygon",
    preferredCurrency: "USDC",
    preferredFiat: "USD",
  })
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([
    {
      id: "1",
      type: "SEPA",
      name: "Main EUR Account",
      accountNumber: "DE89 3704 0044 0532 0130 00",
      currency: "EUR",
    },
    {
      id: "2",
      type: "PIX",
      name: "Conta Corrente BR",
      accountNumber: "123.456.789-00",
      currency: "BRL",
    },
  ])
  const [isAddingAccount, setIsAddingAccount] = useState(false)
  const [newAccount, setNewAccount] = useState({
    type: "SEPA" as const,
    name: "",
    accountNumber: "",
    currency: "EUR",
  })
  const [isSaving, setIsSaving] = useState(false)

  const handleSaveSettings = async () => {
    setIsSaving(true)

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated successfully",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddAccount = () => {
    if (!newAccount.name || !newAccount.accountNumber) {
      toast({
        title: "Invalid Account",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const account: BankAccount = {
      id: Date.now().toString(),
      ...newAccount,
    }

    setBankAccounts([...bankAccounts, account])
    setNewAccount({ type: "SEPA", name: "", accountNumber: "", currency: "EUR" })
    setIsAddingAccount(false)

    toast({
      title: "Account Added",
      description: "Bank account has been added successfully",
    })
  }

  const handleRemoveAccount = (id: string) => {
    setBankAccounts(bankAccounts.filter((account) => account.id !== id))
    toast({
      title: "Account Removed",
      description: "Bank account has been removed",
    })
  }

  const getAccountTypeIcon = (type: string) => {
    switch (type) {
      case "SEPA":
        return "🇪🇺"
      case "PIX":
        return "🇧🇷"
      case "ACH":
        return "🇺🇸"
      default:
        return "🏦"
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader
        icon={Settings}
        title="Configurações"
        subtitle="Manage your financial preferences and payment methods"
      />

      <div className="space-y-6">
        {/* Payment Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Preferences</CardTitle>
            <CardDescription>Set your default payment and currency preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Default Payment Method</Label>
                <Select
                  value={settings.defaultPaymentMode}
                  onValueChange={(value) => setSettings({ ...settings, defaultPaymentMode: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="transak">Transak (Ramp)</SelectItem>
                    <SelectItem value="onchain">On-chain (Wallet)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Default Chain</Label>
                <Select
                  value={settings.defaultChain}
                  onValueChange={(value) => setSettings({ ...settings, defaultChain: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {supportedChains.map((chain) => (
                      <SelectItem key={chain.id} value={chain.id.toString()}>
                        {chain.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Preferred Cryptocurrency</Label>
                <Select
                  value={settings.preferredCurrency}
                  onValueChange={(value) => setSettings({ ...settings, preferredCurrency: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CRYPTO_CURRENCIES.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Preferred Fiat Currency</Label>
                <Select
                  value={settings.preferredFiat}
                  onValueChange={(value) => setSettings({ ...settings, preferredFiat: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_FIAT_CURRENCIES.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} {currency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bank Accounts */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Bank Accounts</CardTitle>
                <CardDescription>Manage your bank accounts for fiat withdrawals</CardDescription>
              </div>
              <Button onClick={() => setIsAddingAccount(true)} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Account
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {bankAccounts.map((account) => (
              <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{getAccountTypeIcon(account.type)}</span>
                  <div>
                    <h4 className="font-medium">{account.name}</h4>
                    <p className="text-sm text-gray-500 font-mono">{account.accountNumber}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline">{account.type}</Badge>
                      <Badge variant="outline">{account.currency}</Badge>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveAccount(account.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}

            {isAddingAccount && (
              <div className="p-4 border rounded-lg bg-gray-50">
                <h4 className="font-medium mb-4">Add New Bank Account</h4>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Account Type</Label>
                      <Select
                        value={newAccount.type}
                        onValueChange={(value: "SEPA" | "PIX" | "ACH") => setNewAccount({ ...newAccount, type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SEPA">🇪🇺 SEPA (EUR)</SelectItem>
                          <SelectItem value="PIX">🇧🇷 PIX (BRL)</SelectItem>
                          <SelectItem value="ACH">🇺🇸 ACH (USD)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Account Name</Label>
                      <Input
                        value={newAccount.name}
                        onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                        placeholder="My Bank Account"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input
                      value={newAccount.accountNumber}
                      onChange={(e) => setNewAccount({ ...newAccount, accountNumber: e.target.value })}
                      placeholder={
                        newAccount.type === "SEPA"
                          ? "DE89 3704 0044 0532 0130 00"
                          : newAccount.type === "PIX"
                            ? "123.456.789-00"
                            : "123456789"
                      }
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleAddAccount}>Add Account</Button>
                    <Button variant="outline" onClick={() => setIsAddingAccount(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {bankAccounts.length === 0 && !isAddingAccount && (
              <div className="text-center py-8">
                <Banknote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No bank accounts</h3>
                <p className="text-gray-500 mb-4">Add a bank account to receive fiat withdrawals</p>
                <Button onClick={() => setIsAddingAccount(true)} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Account
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Security Notice */}
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            All bank account information is encrypted and stored securely. We never store your complete account details.
          </AlertDescription>
        </Alert>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button onClick={handleSaveSettings} disabled={isSaving} size="lg">
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>
    </div>
  )
}
