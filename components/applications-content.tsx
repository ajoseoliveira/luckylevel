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
import {
  Send,
  Inbox,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  MessageSquare,
  DollarSign,
  Building2,
  MapPin,
  Calendar,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { BackButton } from "@/components/back-button"

interface JobApplication {
  id: string
  status: string
  cover_letter: string
  resume_url: string
  applied_at: string
  job_posts: {
    title: string
    company_name: string
    location: string
    salary_min: number
    salary_max: number
    currency: string
  }
  users: {
    full_name: string
    email: string
    avatar_url: string
  }
}

interface ApplicationsContentProps {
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

export default function ApplicationsContent({ user, userData }: ApplicationsContentProps) {
  const { toast } = useToast()
  const [sentApplications, setSentApplications] = useState<JobApplication[]>([])
  const [receivedApplications, setReceivedApplications] = useState<JobApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedApplication, setSelectedApplication] = useState<JobApplication | null>(null)
  const [showProposalModal, setShowProposalModal] = useState(false)
  const [proposal, setProposal] = useState({
    message: "",
    offer_amount: "",
    currency: "USD",
  })

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      // Mock data for development
      const mockSentApplications = [
        {
          id: "1",
          status: "pending",
          cover_letter:
            "I am very interested in this UI/UX Designer position at Amazon. With my 5+ years of experience in user interface design and user experience research, I believe I would be a great fit for your team.",
          resume_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          applied_at: "2024-01-15T10:00:00Z",
          job_posts: {
            title: "UI/UX Designer",
            company_name: "Amazon",
            location: "Seattle, WA",
            salary_min: 80000,
            salary_max: 120000,
            currency: "USD",
          },
          users: {
            full_name: "Angelica Greeze",
            email: "angelica@luckylevel.com",
            avatar_url:
              "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/angelica-illustration-4IwbSEmXCiPgU4XXm0RUyPX2BXqvoz.png",
          },
        },
        {
          id: "2",
          status: "reviewed",
          cover_letter:
            "I'm excited to apply for the Frontend Developer role at Google. My expertise in React, TypeScript, and modern web technologies aligns perfectly with your requirements.",
          resume_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          applied_at: "2024-01-10T14:30:00Z",
          job_posts: {
            title: "Frontend Developer",
            company_name: "Google",
            location: "Mountain View, CA",
            salary_min: 100000,
            salary_max: 150000,
            currency: "USD",
          },
          users: {
            full_name: "Angelica Greeze",
            email: "angelica@luckylevel.com",
            avatar_url:
              "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/angelica-illustration-4IwbSEmXCiPgU4XXm0RUyPX2BXqvoz.png",
          },
        },
      ]

      setSentApplications(mockSentApplications)

      // Mock received applications for premium users
      if (userData?.is_premium) {
        const mockReceivedApplications = [
          {
            id: "3",
            status: "pending",
            cover_letter:
              "I would love to work on your mobile app project. I have extensive experience with React Native and Flutter development.",
            resume_url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            applied_at: "2024-01-12T09:15:00Z",
            job_posts: {
              title: "Mobile Developer",
              company_name: "Lucky Level",
              location: "Remote",
              salary_min: 70000,
              salary_max: 100000,
              currency: "USD",
            },
            users: {
              full_name: "John Developer",
              email: "john@example.com",
              avatar_url: "/developer-working.png",
            },
          },
        ]
        setReceivedApplications(mockReceivedApplications)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error fetching applications",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const updateApplicationStatus = async (applicationId: string, status: string) => {
    try {
      // Simulate API call with timeout
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Update local state instead of making API call
      setReceivedApplications((prev) => prev.map((app) => (app.id === applicationId ? { ...app, status } : app)))

      toast({
        title: "Success",
        description: `Application ${status} successfully`,
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "Error updating application",
        variant: "destructive",
      })
    }
  }

  const sendProposal = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedApplication) return

    try {
      const response = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          application_id: selectedApplication.id,
          to_user_id: selectedApplication.users ? selectedApplication.users.id : selectedApplication.applicant_id,
          message: proposal.message,
          offer_amount: proposal.offer_amount ? Number.parseInt(proposal.offer_amount) : null,
          currency: proposal.currency,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success",
          description: "Proposal sent successfully!",
        })
        setShowProposalModal(false)
        setProposal({ message: "", offer_amount: "", currency: "USD" })
        setSelectedApplication(null)
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to send proposal",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error sending proposal",
        variant: "destructive",
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />
      case "reviewed":
        return <Eye className="w-4 h-4 text-blue-500" />
      case "accepted":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "rejected":
        return <XCircle className="w-4 h-4 text-red-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "reviewed":
        return "bg-blue-100 text-blue-800"
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatSalary = (min: number, max: number, currency: string) => {
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    })

    if (min && max) {
      return `${formatter.format(min)} - ${formatter.format(max)}`
    } else if (min) {
      return `From ${formatter.format(min)}`
    } else if (max) {
      return `Up to ${formatter.format(max)}`
    }
    return "Salary not specified"
  }

  if (loading) {
    return (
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
    )
  }

  return (
    <div className="flex-1 p-6">
      <div className="max-w-6xl mx-auto">
        <BackButton href="/dashboard" label="Back to Dashboard" />

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Applications</h1>
          <p className="text-gray-600">Manage your job applications and responses</p>
        </div>

        <Tabs defaultValue="sent" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="sent" className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              Sent Applications ({sentApplications.length})
            </TabsTrigger>
            <TabsTrigger value="received" className="flex items-center gap-2" disabled={!userData?.is_premium}>
              <Inbox className="w-4 h-4" />
              Received Applications ({receivedApplications.length})
              {!userData?.is_premium && (
                <Badge variant="outline" className="ml-2">
                  Premium
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="sent" className="space-y-4">
            {sentApplications.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Send className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No applications sent</h3>
                  <p className="text-gray-600">Start applying to jobs to see your applications here.</p>
                </CardContent>
              </Card>
            ) : (
              sentApplications.map((application) => (
                <Card key={application.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{application.job_posts.title}</h3>
                          <Badge className={getStatusColor(application.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(application.status)}
                              {application.status}
                            </div>
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            {application.job_posts.company_name}
                          </div>
                          {application.job_posts.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {application.job_posts.location}
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {formatSalary(
                              application.job_posts.salary_min,
                              application.job_posts.salary_max,
                              application.job_posts.currency,
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            Applied {new Date(application.applied_at).toLocaleDateString()}
                          </div>
                        </div>

                        <p className="text-gray-700 line-clamp-2">{application.cover_letter}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="received" className="space-y-4">
            {!userData?.is_premium ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="text-yellow-500 mb-4">
                    <Badge className="w-12 h-12 mx-auto" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Premium Feature</h3>
                  <p className="text-gray-600">Upgrade to premium to receive and manage job applications.</p>
                </CardContent>
              </Card>
            ) : receivedApplications.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <Inbox className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No applications received</h3>
                  <p className="text-gray-600">Post jobs to start receiving applications from candidates.</p>
                </CardContent>
              </Card>
            ) : (
              receivedApplications.map((application) => (
                <Card key={application.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">{application.users.full_name}</h3>
                          <Badge className={getStatusColor(application.status)}>
                            <div className="flex items-center gap-1">
                              {getStatusIcon(application.status)}
                              {application.status}
                            </div>
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div>Applied for: {application.job_posts.title}</div>
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(application.applied_at).toLocaleDateString()}
                          </div>
                        </div>

                        <p className="text-gray-700 mb-4 line-clamp-2">{application.cover_letter}</p>

                        {application.resume_url && (
                          <a
                            href={application.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm"
                          >
                            View Resume →
                          </a>
                        )}
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {application.status === "pending" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, "reviewed")}
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Review
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => updateApplicationStatus(application.id, "rejected")}
                              className="text-red-600 hover:text-red-700"
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}

                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedApplication(application)
                            setShowProposalModal(true)
                          }}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Send Proposal
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Send Proposal Modal */}
      <Dialog open={showProposalModal} onOpenChange={setShowProposalModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Send Proposal to {selectedApplication?.users?.full_name}</DialogTitle>
          </DialogHeader>
          <form onSubmit={sendProposal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Message</label>
              <Textarea
                value={proposal.message}
                onChange={(e) => setProposal({ ...proposal, message: e.target.value })}
                rows={6}
                placeholder="Write your proposal message..."
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Offer Amount (optional)</label>
                <Input
                  type="number"
                  value={proposal.offer_amount}
                  onChange={(e) => setProposal({ ...proposal, offer_amount: e.target.value })}
                  placeholder="50000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Currency</label>
                <select
                  value={proposal.currency}
                  onChange={(e) => setProposal({ ...proposal, currency: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="BRL">BRL</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowProposalModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Send Proposal</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
