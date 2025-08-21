"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PageHeader } from "@/components/web3/page-header"
import { useKYCStatus } from "@/lib/web3/hooks"
import { openTransakKYC } from "@/lib/web3/transak"
import { ShieldCheck, CheckCircle, Clock, XCircle, AlertTriangle, Loader2, DollarSign } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function KYCPage() {
  const { status, limits, setStatus } = useKYCStatus()
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)

  const handleKYCStart = async () => {
    setIsProcessing(true)

    try {
      const result = await openTransakKYC()

      if (result.status === "completed") {
        setStatus("approved")
        toast({
          title: "KYC Completed",
          description: "Your identity verification has been completed successfully",
        })
      } else if (result.status === "canceled") {
        toast({
          title: "KYC Canceled",
          description: "Identity verification was canceled",
          variant: "destructive",
        })
      } else {
        toast({
          title: "KYC Failed",
          description: "There was an issue with your identity verification",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred during KYC",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const getStatusIcon = (currentStatus: string) => {
    switch (currentStatus) {
      case "approved":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "review":
        return <Clock className="h-5 w-5 text-yellow-500" />
      case "rejected":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (currentStatus: string) => {
    switch (currentStatus) {
      case "approved":
        return "bg-green-50 text-green-700 border-green-200"
      case "review":
        return "bg-yellow-50 text-yellow-700 border-yellow-200"
      case "rejected":
        return "bg-red-50 text-red-700 border-red-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  const getStatusText = (currentStatus: string) => {
    switch (currentStatus) {
      case "approved":
        return "Verified"
      case "review":
        return "Under Review"
      case "rejected":
        return "Rejected"
      default:
        return "Pending"
    }
  }

  const kycLevels = [
    {
      level: "Level 1",
      status: status === "pending" ? "pending" : "approved",
      requirements: ["Email verification", "Phone verification"],
      limits: { daily: 100, monthly: 1000 },
      description: "Basic verification for small transactions",
    },
    {
      level: "Level 2",
      status: status === "approved" ? "approved" : status === "review" ? "review" : "pending",
      requirements: ["Government ID", "Proof of address", "Selfie verification"],
      limits: { daily: 1000, monthly: 10000 },
      description: "Enhanced verification for higher limits",
    },
    {
      level: "Level 3",
      status: "pending",
      requirements: ["Enhanced due diligence", "Source of funds", "Business verification"],
      limits: { daily: 10000, monthly: 100000 },
      description: "Premium verification for institutional users",
    },
  ]

  const usagePercentage = (limits.used / limits.monthly) * 100

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader
        icon={ShieldCheck}
        title="KYC & Limites"
        subtitle="Manage your identity verification and transaction limits"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Status */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                Current Verification Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`p-4 rounded-lg border ${getStatusColor(status)}`}>
                <div className="flex items-center gap-3">
                  {getStatusIcon(status)}
                  <div>
                    <h3 className="font-semibold">{getStatusText(status)}</h3>
                    <p className="text-sm opacity-80">
                      {status === "approved" && "Your identity has been verified successfully"}
                      {status === "review" && "Your documents are being reviewed"}
                      {status === "rejected" && "Please resubmit your documents"}
                      {status === "pending" && "Complete your identity verification to increase limits"}
                    </p>
                  </div>
                </div>
              </div>

              {status !== "approved" && (
                <div className="mt-4">
                  <Button
                    onClick={handleKYCStart}
                    disabled={isProcessing}
                    className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : status === "pending" ? (
                      "Start KYC Verification"
                    ) : (
                      "Continue KYC Verification"
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* KYC Levels */}
          <Card>
            <CardHeader>
              <CardTitle>Verification Levels</CardTitle>
              <CardDescription>Different levels provide access to higher transaction limits</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {kycLevels.map((level, index) => (
                <div key={level.level} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold">{level.level}</h3>
                      <Badge
                        variant={level.status === "approved" ? "default" : "secondary"}
                        className={
                          level.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : level.status === "review"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-gray-100 text-gray-800"
                        }
                      >
                        {getStatusText(level.status)}
                      </Badge>
                    </div>
                    <div className="text-right text-sm">
                      <div className="font-medium">${level.limits.daily.toLocaleString()}/day</div>
                      <div className="text-gray-500">${level.limits.monthly.toLocaleString()}/month</div>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{level.description}</p>
                  <div className="space-y-1">
                    <p className="text-sm font-medium">Requirements:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {level.requirements.map((req, reqIndex) => (
                        <li key={reqIndex} className="flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          {req}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Limits Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Current Limits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>Monthly Usage</span>
                  <span className="font-medium">
                    ${limits.used.toLocaleString()} / ${limits.monthly.toLocaleString()}
                  </span>
                </div>
                <Progress value={usagePercentage} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">{usagePercentage.toFixed(1)}% used this month</p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Daily limit</span>
                  <span className="font-medium">${limits.daily.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monthly limit</span>
                  <span className="font-medium">${limits.monthly.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Remaining today</span>
                  <span className="font-medium">${(limits.daily - limits.used * 0.1).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Benefits</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Higher transaction limits</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Priority customer support</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Access to premium features</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Reduced processing fees</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
