"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle, DollarSign, Calendar, FileText, Shield, Users, Clock, ArrowRight, Plus, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Milestone {
  id: string
  title: string
  description: string
  amount: number
  dueDate: string
  status: "pending" | "in_progress" | "completed" | "paid"
}

interface ContractAgreementProps {
  proposal: {
    id: string
    message: string
    offer_amount: number
    currency: string
    job_applications: {
      job_posts: {
        title: string
        company_name: string
        description: string
      }
    }
    from_user: {
      full_name: string
      avatar_url: string
    }
    to_user: {
      full_name: string
      avatar_url: string
    }
  }
  onContractSigned: (contractData: any) => void
  onCancel: () => void
}

export function ContractAgreement({ proposal, onContractSigned, onCancel }: ContractAgreementProps) {
  const { toast } = useToast()
  const [milestones, setMilestones] = useState<Milestone[]>([
    {
      id: "1",
      title: "Project Setup & Planning",
      description: "Initial project setup, requirements analysis, and project planning",
      amount: Math.round(proposal.offer_amount * 0.3),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
    },
    {
      id: "2",
      title: "Development Phase",
      description: "Core development work and implementation",
      amount: Math.round(proposal.offer_amount * 0.5),
      dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
    },
    {
      id: "3",
      title: "Testing & Delivery",
      description: "Final testing, bug fixes, and project delivery",
      amount: Math.round(proposal.offer_amount * 0.2),
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      status: "pending",
    },
  ])

  const [showAddMilestone, setShowAddMilestone] = useState(false)
  const [newMilestone, setNewMilestone] = useState({
    title: "",
    description: "",
    amount: 0,
    dueDate: "",
  })
  const [isCreatingContract, setIsCreatingContract] = useState(false)

  const addMilestone = () => {
    if (!newMilestone.title || !newMilestone.description || newMilestone.amount <= 0) {
      toast({
        title: "Error",
        description: "Please fill in all milestone details",
        variant: "destructive",
      })
      return
    }

    const milestone: Milestone = {
      id: Date.now().toString(),
      title: newMilestone.title,
      description: newMilestone.description,
      amount: newMilestone.amount,
      dueDate: newMilestone.dueDate,
      status: "pending",
    }

    setMilestones([...milestones, milestone])
    setNewMilestone({ title: "", description: "", amount: 0, dueDate: "" })
    setShowAddMilestone(false)
  }

  const removeMilestone = (id: string) => {
    setMilestones(milestones.filter((m) => m.id !== id))
  }

  const updateMilestone = (id: string, updates: Partial<Milestone>) => {
    setMilestones(milestones.map((m) => (m.id === id ? { ...m, ...updates } : m)))
  }

  const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0)

  const createContract = async () => {
    if (totalAmount !== proposal.offer_amount) {
      toast({
        title: "Error",
        description: `Milestone amounts must total ${proposal.offer_amount} ${proposal.currency}`,
        variant: "destructive",
      })
      return
    }

    setIsCreatingContract(true)

    try {
      // Create contract with milestones
      const contractData = {
        proposal_id: proposal.id,
        total_amount: proposal.offer_amount,
        currency: proposal.currency,
        milestones: milestones,
        status: "active",
        created_at: new Date().toISOString(),
      }

      // In a real app, this would call an API to create the contract
      await new Promise((resolve) => setTimeout(resolve, 2000))

      toast({
        title: "Success!",
        description: "Contract created successfully. Proceeding to payment setup...",
      })

      onContractSigned(contractData)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create contract. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsCreatingContract(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Contract Header */}
      <Card className="border-l-4 border-l-green-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700">
            <FileText className="w-5 h-5" />
            Project Contract Agreement
          </CardTitle>
          <CardDescription>
            Define project milestones and payment schedule for secure escrow-based collaboration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Client</h4>
              <div className="flex items-center gap-3">
                <img
                  src={proposal.from_user.avatar_url || "/placeholder.svg?height=40&width=40"}
                  alt={proposal.from_user.full_name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="font-medium">{proposal.from_user.full_name}</p>
                  <p className="text-sm text-gray-600">{proposal.job_applications.job_posts.company_name}</p>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Freelancer</h4>
              <div className="flex items-center gap-3">
                <img
                  src={proposal.to_user.avatar_url || "/placeholder.svg?height=40&width=40"}
                  alt={proposal.to_user.full_name}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="font-medium">{proposal.to_user.full_name}</p>
                  <p className="text-sm text-gray-600">Freelancer</p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h4 className="font-medium text-gray-900 mb-2">Project Details</h4>
            <p className="text-lg font-semibold text-gray-900">{proposal.job_applications.job_posts.title}</p>
            <p className="text-gray-600 mt-1">{proposal.job_applications.job_posts.description}</p>
          </div>

          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-green-600" />
              <span className="font-medium text-green-800">Total Project Value</span>
            </div>
            <span className="text-xl font-bold text-green-800">
              {proposal.offer_amount.toLocaleString()} {proposal.currency}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Milestones */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Project Milestones
              </CardTitle>
              <CardDescription>
                Break down the project into manageable milestones with payment schedules
              </CardDescription>
            </div>
            <Button variant="outline" onClick={() => setShowAddMilestone(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Milestone
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {milestones.map((milestone, index) => (
            <div key={milestone.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      Milestone {index + 1}
                    </Badge>
                    <h4 className="font-medium">{milestone.title}</h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{milestone.description}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-green-600" />
                      <span className="font-medium">
                        {milestone.amount.toLocaleString()} {proposal.currency}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Due: {new Date(milestone.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeMilestone(milestone.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <span className="font-medium">Total Milestone Amount:</span>
            <span className={`font-bold ${totalAmount === proposal.offer_amount ? "text-green-600" : "text-red-600"}`}>
              {totalAmount.toLocaleString()} {proposal.currency}
            </span>
          </div>

          {totalAmount !== proposal.offer_amount && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Milestone amounts must total exactly {proposal.offer_amount.toLocaleString()} {proposal.currency}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Escrow Information */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Shield className="w-5 h-5" />
            Escrow Protection
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <CheckCircle className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <h4 className="font-medium text-blue-800 mb-1">Secure Payment</h4>
              <p className="text-sm text-blue-700">Funds held safely in smart contract escrow</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Users className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <h4 className="font-medium text-green-800 mb-1">Milestone Release</h4>
              <p className="text-sm text-green-700">Payments released upon milestone completion</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Shield className="w-8 h-8 mx-auto text-purple-600 mb-2" />
              <h4 className="font-medium text-purple-800 mb-1">Dispute Protection</h4>
              <p className="text-sm text-purple-700">Built-in dispute resolution system</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          onClick={createContract}
          disabled={totalAmount !== proposal.offer_amount || isCreatingContract}
          className="bg-green-600 hover:bg-green-700"
        >
          {isCreatingContract ? (
            "Creating Contract..."
          ) : (
            <>
              Create Contract & Setup Escrow
              <ArrowRight className="w-4 h-4 ml-2" />
            </>
          )}
        </Button>
      </div>

      {/* Add Milestone Modal */}
      <Dialog open={showAddMilestone} onOpenChange={setShowAddMilestone}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Milestone</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Milestone Title</label>
              <Input
                value={newMilestone.title}
                onChange={(e) => setNewMilestone({ ...newMilestone, title: e.target.value })}
                placeholder="e.g., Frontend Development"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Textarea
                value={newMilestone.description}
                onChange={(e) => setNewMilestone({ ...newMilestone, description: e.target.value })}
                placeholder="Describe what will be delivered in this milestone..."
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Amount ({proposal.currency})</label>
                <Input
                  type="number"
                  value={newMilestone.amount}
                  onChange={(e) => setNewMilestone({ ...newMilestone, amount: Number(e.target.value) })}
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Due Date</label>
                <Input
                  type="date"
                  value={newMilestone.dueDate}
                  onChange={(e) => setNewMilestone({ ...newMilestone, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowAddMilestone(false)}>
                Cancel
              </Button>
              <Button onClick={addMilestone}>Add Milestone</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
