"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MultisigWalletCard } from "@/components/multisig-wallet-card"
import { AmountInput } from "@/components/web3/amount-input"
import { TokenSelect } from "@/components/web3/token-select"
import { useWeb3 } from "@/components/web3/web3-provider"
import {
  getMultisigWallets,
  createMultisigWallet,
  proposeTransaction,
  getRecommendedMultisigSetup,
  type MultisigWallet,
  type CreateMultisigConfig,
  type ProposeTransactionConfig,
} from "@/lib/web3/multisig"
import { Shield, Plus, Users, Lock, Info } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function MultisigPage() {
  const { address, isConnected } = useWeb3()
  const { toast } = useToast()
  const [wallets, setWallets] = useState<MultisigWallet[]>([])
  const [selectedWallet, setSelectedWallet] = useState<MultisigWallet | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showProposeDialog, setShowProposeDialog] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [createForm, setCreateForm] = useState({
    name: "",
    owners: [""],
    threshold: 2,
    jobValue: "",
  })

  const [proposeForm, setProposeForm] = useState({
    to: "",
    amount: "",
    token: "USDC",
    description: "",
    transactionType: "payment" as const,
  })

  useEffect(() => {
    if (isConnected && address) {
      const userWallets = getMultisigWallets(address)
      setWallets(userWallets)
    }
  }, [isConnected, address])

  const handleCreateWallet = async () => {
    if (!createForm.name || createForm.owners.some((owner) => !owner)) {
      toast({
        title: "Invalid Input",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const config: CreateMultisigConfig = {
        name: createForm.name,
        owners: createForm.owners.filter((owner) => owner.trim()),
        threshold: createForm.threshold,
      }

      const result = await createMultisigWallet(config)

      if (result.success) {
        toast({
          title: "Multisig Wallet Created",
          description: `Successfully deployed multisig contract at ${result.walletAddress}`,
        })
        setShowCreateDialog(false)
        setCreateForm({ name: "", owners: [""], threshold: 2, jobValue: "" })
        // Refresh wallets
        if (address) {
          setWallets(getMultisigWallets(address))
        }
      } else {
        toast({
          title: "Creation Failed",
          description: result.error || "Failed to create multisig wallet",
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
      setIsLoading(false)
    }
  }

  const handleProposeTransaction = async () => {
    if (!selectedWallet || !proposeForm.to || !proposeForm.amount || !proposeForm.description) {
      toast({
        title: "Invalid Input",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const config: ProposeTransactionConfig = {
        walletAddress: selectedWallet.address,
        to: proposeForm.to,
        amount: Number.parseFloat(proposeForm.amount),
        token: proposeForm.token,
        description: proposeForm.description,
        transactionType: proposeForm.transactionType,
      }

      const result = await proposeTransaction(config)

      if (result.success) {
        toast({
          title: "Transaction Proposed",
          description: `Transaction ${result.transactionId} is now pending approval`,
        })
        setShowProposeDialog(false)
        setProposeForm({ to: "", amount: "", token: "USDC", description: "", transactionType: "payment" })
        // Refresh wallets
        if (address) {
          setWallets(getMultisigWallets(address))
        }
      } else {
        toast({
          title: "Proposal Failed",
          description: result.error || "Failed to propose transaction",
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
      setIsLoading(false)
    }
  }

  const addOwnerField = () => {
    setCreateForm({
      ...createForm,
      owners: [...createForm.owners, ""],
    })
  }

  const updateOwner = (index: number, value: string) => {
    const newOwners = [...createForm.owners]
    newOwners[index] = value
    setCreateForm({ ...createForm, owners: newOwners })
  }

  const removeOwner = (index: number) => {
    if (createForm.owners.length > 1) {
      const newOwners = createForm.owners.filter((_, i) => i !== index)
      setCreateForm({ ...createForm, owners: newOwners })
    }
  }

  const getRecommendation = () => {
    const jobValue = Number.parseFloat(createForm.jobValue) || 0
    return getRecommendedMultisigSetup(jobValue, "medium")
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-100 rounded-lg">
              <Shield className="h-6 w-6 text-slate-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Multisig Wallets</h1>
              <p className="text-gray-600">Enhanced security with multi-signature smart contracts</p>
            </div>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800">
                <Plus className="h-4 w-4 mr-2" />
                Create Multisig
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Multisig Wallet</DialogTitle>
                <DialogDescription>Set up a multi-signature wallet for enhanced security</DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Wallet Name</Label>
                  <Input
                    id="name"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    placeholder="e.g., Project Escrow Wallet"
                  />
                </div>

                <div>
                  <Label>Owners</Label>
                  <div className="space-y-2">
                    {createForm.owners.map((owner, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          value={owner}
                          onChange={(e) => updateOwner(index, e.target.value)}
                          placeholder="0x..."
                          className="font-mono text-sm"
                        />
                        {createForm.owners.length > 1 && (
                          <Button variant="outline" size="sm" onClick={() => removeOwner(index)}>
                            Remove
                          </Button>
                        )}
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={addOwnerField}>
                      Add Owner
                    </Button>
                  </div>
                </div>

                <div>
                  <Label htmlFor="threshold">Required Signatures</Label>
                  <Input
                    id="threshold"
                    type="number"
                    min="1"
                    max={createForm.owners.length}
                    value={createForm.threshold}
                    onChange={(e) => setCreateForm({ ...createForm, threshold: Number.parseInt(e.target.value) })}
                  />
                </div>

                {/* Recommendation */}
                <div className="p-3 bg-cyan-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="h-4 w-4 text-cyan-600" />
                    <span className="text-sm font-medium text-cyan-900">Recommendation</span>
                  </div>
                  <p className="text-sm text-cyan-800">{getRecommendation().description}</p>
                </div>

                <Button onClick={handleCreateWallet} disabled={isLoading} className="w-full">
                  {isLoading ? "Creating..." : "Create Multisig Wallet"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Content */}
      <Tabs defaultValue="wallets" className="space-y-6">
        <TabsList>
          <TabsTrigger value="wallets">My Wallets</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        <TabsContent value="wallets" className="space-y-6">
          {wallets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wallets.map((wallet) => (
                <MultisigWalletCard
                  key={wallet.address}
                  wallet={wallet}
                  currentUserAddress={address}
                  onViewDetails={(wallet) => {
                    // TODO: Implement wallet details view
                    console.log("View details for:", wallet)
                  }}
                  onProposeTransaction={(wallet) => {
                    setSelectedWallet(wallet)
                    setShowProposeDialog(true)
                  }}
                />
              ))}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Multisig Wallets</h3>
                <p className="text-gray-500 mb-4">Create your first multisig wallet for enhanced security</p>
                <Button onClick={() => setShowCreateDialog(true)}>Create Multisig Wallet</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="features">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <Shield className="h-8 w-8 text-cyan-500 mb-2" />
                <CardTitle>Enhanced Security</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Require multiple signatures for transactions, eliminating single points of failure
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-blue-500 mb-2" />
                <CardTitle>Collaborative Control</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Share wallet control with team members, clients, or arbitrators for transparent operations
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Lock className="h-8 w-8 text-purple-500 mb-2" />
                <CardTitle>Smart Contract Escrow</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">
                  Automated escrow with programmable release conditions and dispute resolution
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Propose Transaction Dialog */}
      <Dialog open={showProposeDialog} onOpenChange={setShowProposeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Propose Transaction</DialogTitle>
            <DialogDescription>Create a new transaction for multisig approval</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="to">Recipient Address</Label>
              <Input
                id="to"
                value={proposeForm.to}
                onChange={(e) => setProposeForm({ ...proposeForm, to: e.target.value })}
                placeholder="0x..."
                className="font-mono text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <AmountInput
                label="Amount"
                value={proposeForm.amount}
                onChange={(value) => setProposeForm({ ...proposeForm, amount: value })}
                placeholder="0.00"
              />
              <TokenSelect
                label="Token"
                value={proposeForm.token}
                onChange={(value) => setProposeForm({ ...proposeForm, token: value })}
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={proposeForm.description}
                onChange={(e) => setProposeForm({ ...proposeForm, description: e.target.value })}
                placeholder="Describe the purpose of this transaction..."
                rows={3}
              />
            </div>

            <Button onClick={handleProposeTransaction} disabled={isLoading} className="w-full">
              {isLoading ? "Proposing..." : "Propose Transaction"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
