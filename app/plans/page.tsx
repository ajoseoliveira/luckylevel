import type { Metadata } from "next"
import PlansContent from "@/components/plans-content"

export const metadata: Metadata = {
  title: "Plans - Lucky Level",
  description: "Choose the perfect plan for your freelancing needs with multi-chain escrow security",
}

export default function PlansPage() {
  return <PlansContent />
}
