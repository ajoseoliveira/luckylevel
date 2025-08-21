"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Star, Shield, Zap, Crown } from "lucide-react"

const plans = [
  {
    name: "Starter",
    price: "Free",
    description: "Perfect for getting started with secure freelancing",
    icon: Zap,
    features: [
      "Basic KYC verification",
      "Up to $1,000 per transaction",
      "Polygon network support",
      "Standard dispute resolution",
      "Email support",
      "Basic profile features",
    ],
    limitations: ["Limited to 5 transactions per month", "No priority support", "Basic escrow features only"],
    buttonText: "Get Started",
    popular: false,
  },
  {
    name: "Professional",
    price: "$29/month",
    description: "For serious freelancers who need advanced features",
    icon: Shield,
    features: [
      "Enhanced KYC + Basic KYB",
      "Up to $10,000 per transaction",
      "Polygon + BSC network support",
      "Priority dispute resolution",
      "Live chat support",
      "Advanced profile & portfolio",
      "Custom contract templates",
      "Analytics dashboard",
    ],
    limitations: ["Up to 50 transactions per month"],
    buttonText: "Upgrade to Pro",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "$99/month",
    description: "For agencies and high-volume professionals",
    icon: Crown,
    features: [
      "Full KYC + Enhanced KYB",
      "Unlimited transaction amounts",
      "All supported networks",
      "Dedicated dispute manager",
      "Priority phone support",
      "White-label solutions",
      "API access",
      "Custom integrations",
      "Team management",
      "Advanced analytics",
    ],
    limitations: [],
    buttonText: "Contact Sales",
    popular: false,
  },
]

export default function PlansContent() {
  const [isAnnual, setIsAnnual] = useState(false)

  const handleUpgrade = (planName: string) => {
    if (planName === "Starter") {
      // Redirect to signup
      window.location.href = "/auth/signup"
    } else if (planName === "Enterprise") {
      // Contact sales
      window.location.href = "/contact"
    } else {
      // Redirect to payment with Transak
      window.location.href = "/finance/upgrade?plan=professional"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Choose Your Plan</h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Secure your freelancing journey with multi-chain escrow protection. From basic verification to
            enterprise-grade solutions.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <span className={`text-sm ${!isAnnual ? "text-gray-900 font-medium" : "text-gray-500"}`}>Monthly</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isAnnual ? "bg-blue-600" : "bg-gray-200"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAnnual ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className={`text-sm ${isAnnual ? "text-gray-900 font-medium" : "text-gray-500"}`}>Annual</span>
            {isAnnual && (
              <Badge variant="secondary" className="ml-2">
                Save 20%
              </Badge>
            )}
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan) => {
            const Icon = plan.icon
            const monthlyPrice = plan.price === "Free" ? "Free" : plan.price === "$29/month" ? "$29" : "$99"
            const annualPrice = plan.price === "Free" ? "Free" : plan.price === "$29/month" ? "$23" : "$79"
            const displayPrice = isAnnual ? annualPrice : monthlyPrice

            return (
              <Card
                key={plan.name}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-xl ${
                  plan.popular
                    ? "border-2 border-blue-500 shadow-lg scale-105"
                    : "border border-gray-200 hover:border-blue-300"
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-center py-2 text-sm font-medium">
                    <Star className="inline-block w-4 h-4 mr-1" />
                    Most Popular
                  </div>
                )}

                <CardHeader className={`text-center ${plan.popular ? "pt-12" : "pt-6"}`}>
                  <div className="flex justify-center mb-4">
                    <div
                      className={`p-3 rounded-full ${
                        plan.name === "Starter"
                          ? "bg-green-100 text-green-600"
                          : plan.name === "Professional"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-purple-100 text-purple-600"
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-gray-900">{displayPrice}</span>
                    {plan.price !== "Free" && <span className="text-gray-500">/{isAnnual ? "year" : "month"}</span>}
                  </div>
                  <CardDescription className="mt-2">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="px-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {plan.limitations.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-2">Limitations:</p>
                      <ul className="space-y-1">
                        {plan.limitations.map((limitation, index) => (
                          <li key={index} className="text-xs text-gray-500">
                            • {limitation}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="px-6 pb-6">
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                        : ""
                    }`}
                    variant={plan.popular ? "default" : "outline"}
                    onClick={() => handleUpgrade(plan.name)}
                  >
                    {plan.buttonText}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {/* Features Comparison */}
        <div className="mt-20">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Platform Features</h2>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Multi-Chain Security</h3>
              <p className="text-gray-600">Secure escrow on Polygon and BSC networks with smart contract protection</p>
            </div>

            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">KYC/KYB Verification</h3>
              <p className="text-gray-600">Multiple verification levels to ensure trust and compliance</p>
            </div>

            <div className="text-center">
              <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Instant Payments</h3>
              <p className="text-gray-600">Fast and secure payments with Transak integration</p>
            </div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Frequently Asked Questions</h2>

          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2">What is multi-chain escrow?</h3>
              <p className="text-gray-600">
                Our escrow system operates on multiple blockchain networks (Polygon, BSC) to provide secure,
                transparent, and cost-effective transaction protection.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2">How does KYC/KYB verification work?</h3>
              <p className="text-gray-600">
                We offer multiple verification levels from basic identity checks to enhanced business verification,
                ensuring compliance and building trust.
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-900 mb-2">Can I upgrade or downgrade my plan?</h3>
              <p className="text-gray-600">
                Yes, you can change your plan at any time. Upgrades take effect immediately, and downgrades take effect
                at the next billing cycle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
