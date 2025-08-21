"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ContractAgreement } from "@/components/contract-agreement"
import ProposalsContent from "@/components/proposals-content"
import { useToast } from "@/hooks/use-toast"
import { BackButton } from "@/components/back-button"

export default function ProposalsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [showContractModal, setShowContractModal] = useState(false)
  const [selectedProposal, setSelectedProposal] = useState<any>(null)

  // Mock user data
  const mockUser = {
    id: "mock-user-id",
    email: "user@example.com",
  }

  const mockUserData = {
    full_name: "Angelica Greeze",
    avatar_url:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/attachments/gen-images/public/angelica-illustration-4IwbSEmXCiPgU4XXm0RUyPX2BXqvoz.png",
    is_premium: true,
  }

  // Listen for accepted proposals to trigger contract creation
  useEffect(() => {
    const handleProposalAccepted = (proposal: any) => {
      setSelectedProposal(proposal)
      setShowContractModal(true)
    }

    // In a real app, this would be triggered by the proposals component
    // For demo purposes, we'll simulate this
    const checkForAcceptedProposals = () => {
      // This would be replaced with real event handling
    }

    checkForAcceptedProposals()
  }, [])

  const handleContractSigned = async (contractData: any) => {
    try {
      // Create contract in database
      const response = await fetch("/api/contracts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contractData),
      })

      if (response.ok) {
        const { contract } = await response.json()
        toast({
          title: "Contract Created!",
          description: "Redirecting to contract management...",
        })

        // Redirect to contract page
        router.push(`/contracts/${contract.id}`)
      } else {
        throw new Error("Failed to create contract")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create contract. Please try again.",
        variant: "destructive",
      })
    } finally {
      setShowContractModal(false)
      setSelectedProposal(null)
    }
  }

  const handleContractCancel = () => {
    setShowContractModal(false)
    setSelectedProposal(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-4 md:py-8 px-4 md:px-6">
        <BackButton href="/dashboard" label="Back to Dashboard" />
      </div>

      <ProposalsContent user={mockUser} userData={mockUserData} />

      {/* Contract Agreement Modal */}
      {showContractModal && selectedProposal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <ContractAgreement
                proposal={selectedProposal}
                onContractSigned={handleContractSigned}
                onCancel={handleContractCancel}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
