"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { MilestoneTracker } from "@/components/milestone-tracker"
import { PaymentConfirmation } from "@/components/payment-confirmation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, FileText, DollarSign, Calendar, Shield, MessageSquare, ExternalLink } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Contract {
  id: string
  proposal_id: string
  total_amount: number
  currency: string
  status: "active" | "completed" | "cancelled"
  created_at: string
  client: {
    full_name: string
    avatar_url: string
    email: string
  }
  freelancer: {
    full_name: string
    avatar_url: string
    email: string
  }
  project: {
    title: string
    description: string
    company_name: string
  }
  milestones: Array<{
    id: string
    title: string
    description: string
    amount: number
    dueDate: string
    status: "pending" | "in_progress" | "submitted" | "approved" | "paid"
    deliverables?: string[]
    submissionNote?: string
    submittedAt?: string
    approvedAt?: string
    paidAt?: string
  }>
}

export default function ContractPage() {
  const params = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const [contract, setContract] = useState<Contract | null>(null)
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState<"client" | "freelancer">("freelancer")
  const [showPaymentConfirmation, setShowPaymentConfirmation] = useState(false)
  const [currentPayment, setCurrentPayment] = useState<any>(null)

  useEffect(() => {
    fetchContract()
  }, [params.id])

  const fetchContract = async () => {
    try {
      // Mock contract data - in real app this would be an API call
      const mockContract: Contract = {
        id: params.id as string,
        proposal_id: "prop_123",
        total_amount: 5000,
        currency: "USDC",
        status: "active",
        created_at: "2024-01-15T10:00:00Z",
        client: {
          full_name: "Tech Innovations Inc.",
          avatar_url: "/company-logo.png",
          email: "hiring@techinnovations.com",
        },
        freelancer: {
          full_name: "Angelica Greeze",
          avatar_url:
            "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/angelica-illustration-4IwbSEmXCiPgU4XXm0RUyPX2BXqvoz.png",
          email: "angelica@luckylevel.com",
        },
        project: {
          title: "E-commerce Website Development",
          description: "Build a modern e-commerce platform with React and Node.js",
          company_name: "Tech Innovations Inc.",
        },
        milestones: [
          {
            id: "1",
            title: "Project Setup & Planning",
            description: "Initial project setup, requirements analysis, and project planning",
            amount: 1500,
            dueDate: "2024-01-22T00:00:00Z",
            status: "paid",
            submissionNote: "Completed project setup and created detailed technical specifications",
            submittedAt: "2024-01-20T14:30:00Z",
            approvedAt: "2024-01-21T09:15:00Z",
            paidAt: "2024-01-21T09:20:00Z",
          },
          {
            id: "2",
            title: "Frontend Development",
            description: "Build the user interface and user experience components",
            amount: 2500,
            dueDate: "2024-02-05T00:00:00Z",
            status: "submitted",
            submissionNote: "Completed all frontend components. Demo available at: https://demo.example.com",
            submittedAt: "2024-02-03T16:45:00Z",
          },
          {
            id: "3",
            title: "Backend & Integration",
            description: "Develop backend APIs and integrate with frontend",
            amount: 1000,
            dueDate: "2024-02-15T00:00:00Z",
            status: "in_progress",
          },
        ],
      }

      setContract(mockContract)
      // Mock user role determination
      setUserRole("client") // In real app, this would be determined by auth
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load contract details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleMilestoneUpdate = async (milestoneId: string, updates: any) => {
    if (!contract) return

    const updatedMilestones = contract.milestones.map((m) => (m.id === milestoneId ? { ...m, ...updates } : m))

    setContract({
      ...contract,
      milestones: updatedMilestones,
    })

    // In real app, this would make an API call to update the milestone
    console.log("Updating milestone:", milestoneId, updates)
  }

  const handlePaymentRelease = async (milestoneId: string) => {
    const milestone = contract?.milestones.find((m) => m.id === milestoneId)
    if (!milestone) return

    // Show payment confirmation
    setCurrentPayment({
      milestoneId,
      amount: milestone.amount,
      currency: contract.currency,
      recipient: contract.freelancer.full_name,
      milestoneTitle: milestone.title,
    })
    setShowPaymentConfirmation(true)

    // Simulate payment processing
    setTimeout(() => {
      handleMilestoneUpdate(milestoneId, {
        status: "paid",
        paidAt: new Date().toISOString(),
      })
      setShowPaymentConfirmation(false)
      setCurrentPayment(null)
    }, 5000)
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!contract) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-600">Contract not found</p>
        <Button onClick={() => router.back()} className="mt-4">
          Go Back
        </Button>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{contract.project.title}</h1>
          <p className="text-gray-600">Contract #{contract.id.slice(0, 8)}</p>
        </div>
        <Badge
          className={
            contract.status === "active"
              ? "bg-green-100 text-green-800"
              : contract.status === "completed"
                ? "bg-blue-100 text-blue-800"
                : "bg-gray-100 text-gray-800"
          }
        >
          {contract.status}
        </Badge>
      </div>

      <Tabs defaultValue="milestones" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="details">Contract Details</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
        </TabsList>

        <TabsContent value="milestones" className="space-y-6">
          <MilestoneTracker
            milestones={contract.milestones}
            contractId={contract.id}
            userRole={userRole}
            onMilestoneUpdate={handleMilestoneUpdate}
            onPaymentRelease={handlePaymentRelease}
          />
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          {/* Contract Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Contract Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Client</h4>
                  <div className="flex items-center gap-3">
                    <img
                      src={contract.client.avatar_url || "/placeholder.svg?height=48&width=48"}
                      alt={contract.client.full_name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{contract.client.full_name}</p>
                      <p className="text-sm text-gray-600">{contract.client.email}</p>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Freelancer</h4>
                  <div className="flex items-center gap-3">
                    <img
                      src={contract.freelancer.avatar_url || "/placeholder.svg?height=48&width=48"}
                      alt={contract.freelancer.full_name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{contract.freelancer.full_name}</p>
                      <p className="text-sm text-gray-600">{contract.freelancer.email}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <DollarSign className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                  <p className="font-medium text-blue-800">Total Value</p>
                  <p className="text-xl font-bold text-blue-900">
                    {contract.total_amount.toLocaleString()} {contract.currency}
                  </p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <Calendar className="w-8 h-8 mx-auto text-green-600 mb-2" />
                  <p className="font-medium text-green-800">Started</p>
                  <p className="text-lg font-bold text-green-900">
                    {new Date(contract.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <Shield className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                  <p className="font-medium text-purple-800">Escrow Protected</p>
                  <p className="text-lg font-bold text-purple-900">Smart Contract</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Project Description */}
          <Card>
            <CardHeader>
              <CardTitle>Project Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{contract.project.description}</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Project Communication
              </CardTitle>
              <CardDescription>Communicate with your project partner</CardDescription>
            </CardHeader>
            <CardContent className="text-center py-12">
              <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Direct Communication</h3>
              <p className="text-gray-600 mb-4">
                Use the messaging system to communicate about project details, milestones, and deliverables.
              </p>
              <Button>
                <MessageSquare className="w-4 h-4 mr-2" />
                Open Messages
                <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Confirmation Modal */}
      {showPaymentConfirmation && currentPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <PaymentConfirmation
              status="processing"
              amount={currentPayment.amount}
              currency={currentPayment.currency}
              recipient={currentPayment.recipient}
              jobTitle={currentPayment.milestoneTitle}
              paymentType="milestone"
              transactionHash="0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
              orderId={`milestone_${currentPayment.milestoneId}_${Date.now()}`}
            />
          </div>
        </div>
      )}
    </div>
  )
}
