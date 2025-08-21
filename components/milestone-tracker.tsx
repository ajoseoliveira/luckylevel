"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { CheckCircle, Clock, DollarSign, Calendar, FileText, Upload, AlertTriangle, ArrowRight } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Milestone {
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
}

interface MilestoneTrackerProps {
  milestones: Milestone[]
  contractId: string
  userRole: "client" | "freelancer"
  onMilestoneUpdate: (milestoneId: string, updates: Partial<Milestone>) => void
  onPaymentRelease: (milestoneId: string) => void
}

export function MilestoneTracker({
  milestones,
  contractId,
  userRole,
  onMilestoneUpdate,
  onPaymentRelease,
}: MilestoneTrackerProps) {
  const { toast } = useToast()
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)
  const [showSubmissionModal, setShowSubmissionModal] = useState(false)
  const [showApprovalModal, setShowApprovalModal] = useState(false)
  const [submissionNote, setSubmissionNote] = useState("")
  const [approvalNote, setApprovalNote] = useState("")

  const getStatusIcon = (status: Milestone["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4 text-gray-500" />
      case "in_progress":
        return <Clock className="w-4 h-4 text-blue-500" />
      case "submitted":
        return <FileText className="w-4 h-4 text-yellow-500" />
      case "approved":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "paid":
        return <DollarSign className="w-4 h-4 text-green-600" />
      default:
        return <Clock className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: Milestone["status"]) => {
    switch (status) {
      case "pending":
        return "bg-gray-100 text-gray-800"
      case "in_progress":
        return "bg-blue-100 text-blue-800"
      case "submitted":
        return "bg-yellow-100 text-yellow-800"
      case "approved":
        return "bg-green-100 text-green-800"
      case "paid":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getProgressPercentage = () => {
    const totalMilestones = milestones.length
    const completedMilestones = milestones.filter((m) => m.status === "paid").length
    return totalMilestones > 0 ? (completedMilestones / totalMilestones) * 100 : 0
  }

  const getTotalPaid = () => {
    return milestones.filter((m) => m.status === "paid").reduce((sum, m) => sum + m.amount, 0)
  }

  const getTotalAmount = () => {
    return milestones.reduce((sum, m) => sum + m.amount, 0)
  }

  const startMilestone = (milestone: Milestone) => {
    onMilestoneUpdate(milestone.id, { status: "in_progress" })
    toast({
      title: "Milestone Started",
      description: `Work has begun on "${milestone.title}"`,
    })
  }

  const submitMilestone = () => {
    if (!selectedMilestone) return

    onMilestoneUpdate(selectedMilestone.id, {
      status: "submitted",
      submissionNote,
      submittedAt: new Date().toISOString(),
    })

    toast({
      title: "Milestone Submitted",
      description: "Your work has been submitted for review",
    })

    setShowSubmissionModal(false)
    setSubmissionNote("")
    setSelectedMilestone(null)
  }

  const approveMilestone = () => {
    if (!selectedMilestone) return

    onMilestoneUpdate(selectedMilestone.id, {
      status: "approved",
      approvedAt: new Date().toISOString(),
    })

    // Trigger payment release
    onPaymentRelease(selectedMilestone.id)

    toast({
      title: "Milestone Approved",
      description: "Payment is being released from escrow",
    })

    setShowApprovalModal(false)
    setApprovalNote("")
    setSelectedMilestone(null)
  }

  const requestRevision = () => {
    if (!selectedMilestone) return

    onMilestoneUpdate(selectedMilestone.id, {
      status: "in_progress",
    })

    toast({
      title: "Revision Requested",
      description: "The freelancer has been notified of required changes",
    })

    setShowApprovalModal(false)
    setApprovalNote("")
    setSelectedMilestone(null)
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Project Progress
          </CardTitle>
          <CardDescription>Track milestone completion and payment releases</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm">
            <span>Overall Progress</span>
            <span className="font-medium">{Math.round(getProgressPercentage())}% Complete</span>
          </div>
          <Progress value={getProgressPercentage()} className="h-2" />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-600 mb-1">Total Project Value</p>
              <p className="text-lg font-bold text-blue-800">${getTotalAmount().toLocaleString()}</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-600 mb-1">Amount Paid</p>
              <p className="text-lg font-bold text-green-800">${getTotalPaid().toLocaleString()}</p>
            </div>
            <div className="text-center p-3 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-600 mb-1">In Escrow</p>
              <p className="text-lg font-bold text-yellow-800">
                ${(getTotalAmount() - getTotalPaid()).toLocaleString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones List */}
      <div className="space-y-4">
        {milestones.map((milestone, index) => (
          <Card key={milestone.id} className="relative">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      Milestone {index + 1}
                    </Badge>
                    <h3 className="font-semibold text-lg">{milestone.title}</h3>
                    <Badge className={getStatusColor(milestone.status)}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(milestone.status)}
                        {milestone.status.replace("_", " ")}
                      </div>
                    </Badge>
                  </div>

                  <p className="text-gray-600 mb-3">{milestone.description}</p>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-medium">${milestone.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      <span>Due: {new Date(milestone.dueDate).toLocaleDateString()}</span>
                    </div>
                  </div>

                  {milestone.submissionNote && (
                    <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg mb-3">
                      <p className="text-sm text-yellow-800">
                        <strong>Submission Note:</strong> {milestone.submissionNote}
                      </p>
                      {milestone.submittedAt && (
                        <p className="text-xs text-yellow-600 mt-1">
                          Submitted: {new Date(milestone.submittedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 ml-4">
                  {userRole === "freelancer" && (
                    <>
                      {milestone.status === "pending" && (
                        <Button onClick={() => startMilestone(milestone)} size="sm">
                          Start Work
                        </Button>
                      )}
                      {milestone.status === "in_progress" && (
                        <Button
                          onClick={() => {
                            setSelectedMilestone(milestone)
                            setShowSubmissionModal(true)
                          }}
                          size="sm"
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          <Upload className="w-4 h-4 mr-1" />
                          Submit Work
                        </Button>
                      )}
                    </>
                  )}

                  {userRole === "client" && milestone.status === "submitted" && (
                    <Button
                      onClick={() => {
                        setSelectedMilestone(milestone)
                        setShowApprovalModal(true)
                      }}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Review & Approve
                    </Button>
                  )}

                  {milestone.status === "approved" && (
                    <Badge className="bg-green-100 text-green-800">
                      <ArrowRight className="w-3 h-3 mr-1" />
                      Payment Processing
                    </Badge>
                  )}

                  {milestone.status === "paid" && (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Submit Work Modal */}
      <Dialog open={showSubmissionModal} onOpenChange={setShowSubmissionModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Milestone Work</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-1">{selectedMilestone?.title}</h4>
              <p className="text-sm text-blue-700">{selectedMilestone?.description}</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Submission Notes</label>
              <Textarea
                value={submissionNote}
                onChange={(e) => setSubmissionNote(e.target.value)}
                placeholder="Describe what you've completed, include links to deliverables, and any notes for the client..."
                rows={4}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowSubmissionModal(false)}>
                Cancel
              </Button>
              <Button onClick={submitMilestone} disabled={!submissionNote.trim()}>
                Submit for Review
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Approval Modal */}
      <Dialog open={showApprovalModal} onOpenChange={setShowApprovalModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Milestone Submission</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-1">{selectedMilestone?.title}</h4>
              <p className="text-sm text-yellow-700 mb-2">{selectedMilestone?.description}</p>
              {selectedMilestone?.submissionNote && (
                <div className="mt-2 p-2 bg-white rounded border">
                  <p className="text-sm">
                    <strong>Freelancer Notes:</strong> {selectedMilestone.submissionNote}
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">Approve & Release Payment</p>
                  <p className="text-sm text-green-700">
                    This will release ${selectedMilestone?.amount.toLocaleString()} from escrow to the freelancer
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowApprovalModal(false)}>
                Cancel
              </Button>
              <Button
                variant="outline"
                onClick={requestRevision}
                className="text-yellow-600 hover:text-yellow-700 bg-transparent"
              >
                <AlertTriangle className="w-4 h-4 mr-1" />
                Request Revision
              </Button>
              <Button onClick={approveMilestone} className="bg-green-600 hover:bg-green-700">
                <CheckCircle className="w-4 h-4 mr-1" />
                Approve & Release Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
