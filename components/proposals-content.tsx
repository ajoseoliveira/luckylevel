"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Sidebar } from "@/components/sidebar"
import {
  Send,
  Inbox,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  Building2,
  Calendar,
  ArrowRight,
  Handshake,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Proposal {
  id: string
  message: string
  offer_amount: number
  currency: string
  status: string
  created_at: string
  job_applications: {
    job_posts: {
      title: string
      company_name: string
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

interface ProposalsContentProps {
  user: {
    id: string
    email?: string
  }
  userData: {
    full_name: string
    avatar_url: string
    is_premium: boolean
  } | null
}

export default function ProposalsContent({ user, userData }: ProposalsContentProps) {
  const { toast } = useToast()
  const [sentProposals, setSentProposals] = useState<Proposal[]>([])
  const [receivedProposals, setReceivedProposals] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null)
  const [showResponseModal, setShowResponseModal] = useState(false)
  const [response, setResponse] = useState({
    message: "",
    counter_offer: "",
    action: "accept", // accept, reject, negotiate
  })

  useEffect(() => {
    fetchProposals()
  }, [])

  const fetchProposals = async () => {
    try {
      const response = await fetch("/api/proposals")
      if (response.ok) {
        const data = await response.json()
        const proposals = data.proposals || []

        // Separate sent and received proposals
        const sent = proposals.filter((p: Proposal) => p.from_user && p.from_user.full_name)
        const received = proposals.filter((p: Proposal) => p.to_user && p.to_user.full_name)

        setSentProposals(sent)
        setReceivedProposals(received)
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch proposals",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error fetching proposals",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const respondToProposal = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedProposal) return

    try {
      const responseData: any = {
        status: response.action === "accept" ? "accepted" : response.action === "reject" ? "rejected" : "negotiating",
        response_message: response.message,
      }

      if (response.action === "negotiate" && response.counter_offer) {
        responseData.counter_offer = Number.parseInt(response.counter_offer)
      }

      const apiResponse = await fetch(`/api/proposals/${selectedProposal.id}/respond`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(responseData),
      })

      if (apiResponse.ok) {
        toast({
          title: "Success",
          description: `Proposal ${response.action}ed successfully!`,
        })
        setShowResponseModal(false)
        setResponse({ message: "", counter_offer: "", action: "accept" })
        setSelectedProposal(null)
        fetchProposals()
      } else {
        const error = await apiResponse.json()
        toast({
          title: "Error",
          description: error.error || "Failed to respond to proposal",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error responding to proposal",
        variant: "destructive",
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />
      case "accepted":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "rejected":
        return <XCircle className="w-4 h-4 text-red-500" />
      case "negotiating":
        return <Handshake className="w-4 h-4 text-blue-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "negotiating":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 p-6">
          <div className="max-w-6xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Proposals</h1>
            <p className="text-gray-600">Manage job proposals and negotiations</p>
          </div>

          <Tabs defaultValue="received" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="received" className="flex items-center gap-2">
                <Inbox className="w-4 h-4" />
                Received Proposals ({receivedProposals.length})
              </TabsTrigger>
              <TabsTrigger value="sent" className="flex items-center gap-2">
                <Send className="w-4 h-4" />
                Sent Proposals ({sentProposals.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="received" className="space-y-4">
              {receivedProposals.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Inbox className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals received</h3>
                    <p className="text-gray-600">Apply to jobs to start receiving proposals from employers.</p>
                  </CardContent>
                </Card>
              ) : (
                receivedProposals.map((proposal) => (
                  <Card key={proposal.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              Proposal from {proposal.from_user.full_name}
                            </h3>
                            <Badge className={getStatusColor(proposal.status)}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(proposal.status)}
                                {proposal.status}
                              </div>
                            </Badge>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {proposal.job_applications.job_posts.title} at{" "}
                              {proposal.job_applications.job_posts.company_name}
                            </div>
                            {proposal.offer_amount && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                {formatCurrency(proposal.offer_amount, proposal.currency)}
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(proposal.created_at).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-gray-700 mb-4">{proposal.message}</p>
                        </div>

                        <div className="flex items-center gap-2 ml-4">
                          {proposal.status === "pending" && (
                            <Button
                              onClick={() => {
                                setSelectedProposal(proposal)
                                setShowResponseModal(true)
                              }}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <ArrowRight className="w-4 h-4 mr-1" />
                              Respond
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="sent" className="space-y-4">
              {sentProposals.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Send className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No proposals sent</h3>
                    <p className="text-gray-600">Start sending proposals to job applicants to see them here.</p>
                  </CardContent>
                </Card>
              ) : (
                sentProposals.map((proposal) => (
                  <Card key={proposal.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              Proposal to {proposal.to_user.full_name}
                            </h3>
                            <Badge className={getStatusColor(proposal.status)}>
                              <div className="flex items-center gap-1">
                                {getStatusIcon(proposal.status)}
                                {proposal.status}
                              </div>
                            </Badge>
                          </div>

                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1">
                              <Building2 className="w-4 h-4" />
                              {proposal.job_applications.job_posts.title} at{" "}
                              {proposal.job_applications.job_posts.company_name}
                            </div>
                            {proposal.offer_amount && (
                              <div className="flex items-center gap-1">
                                <DollarSign className="w-4 h-4" />
                                {formatCurrency(proposal.offer_amount, proposal.currency)}
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(proposal.created_at).toLocaleDateString()}
                            </div>
                          </div>

                          <p className="text-gray-700">{proposal.message}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Response Modal */}
      <Dialog open={showResponseModal} onOpenChange={setShowResponseModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Respond to Proposal</DialogTitle>
          </DialogHeader>
          <form onSubmit={respondToProposal} className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">Original Proposal</h4>
              <p className="text-gray-700 text-sm mb-2">{selectedProposal?.message}</p>
              {selectedProposal?.offer_amount && (
                <p className="text-sm text-gray-600">
                  Offer: {formatCurrency(selectedProposal.offer_amount, selectedProposal.currency)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Response Type</label>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant={response.action === "accept" ? "default" : "outline"}
                  onClick={() => setResponse({ ...response, action: "accept" })}
                  className="w-full"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Accept
                </Button>
                <Button
                  type="button"
                  variant={response.action === "negotiate" ? "default" : "outline"}
                  onClick={() => setResponse({ ...response, action: "negotiate" })}
                  className="w-full"
                >
                  <Handshake className="w-4 h-4 mr-1" />
                  Negotiate
                </Button>
                <Button
                  type="button"
                  variant={response.action === "reject" ? "destructive" : "outline"}
                  onClick={() => setResponse({ ...response, action: "reject" })}
                  className="w-full"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Reject
                </Button>
              </div>
            </div>

            {response.action === "negotiate" && (
              <div>
                <label className="block text-sm font-medium mb-1">Counter Offer Amount</label>
                <Input
                  type="number"
                  value={response.counter_offer}
                  onChange={(e) => setResponse({ ...response, counter_offer: e.target.value })}
                  placeholder="Enter your counter offer"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <Textarea
                value={response.message}
                onChange={(e) => setResponse({ ...response, message: e.target.value })}
                rows={4}
                placeholder={
                  response.action === "accept"
                    ? "Thank you for the offer! I'm excited to move forward..."
                    : response.action === "negotiate"
                      ? "Thank you for the offer. I'd like to discuss the terms..."
                      : "Thank you for considering me, but I won't be able to accept this offer..."
                }
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowResponseModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Send Response</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
