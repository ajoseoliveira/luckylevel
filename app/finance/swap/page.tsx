"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Info, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function SwapPage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="text-center space-y-6">
        <Card className="border-2 border-cyan-200 bg-gradient-to-br from-cyan-50 to-blue-50">
          <CardHeader>
            <CardTitle className="text-2xl text-cyan-800">Swap Feature Discontinued</CardTitle>
            <CardDescription className="text-cyan-700">
              To maintain focus on our core job platform services, internal token swapping has been removed.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-cyan-200 bg-cyan-50">
              <Info className="h-4 w-4 text-cyan-600" />
              <AlertDescription className="text-cyan-800">
                All cryptocurrency conversions are now handled through our secure Transak integration for the best user
                experience.
              </AlertDescription>
            </Alert>

            <div className="space-y-3">
              <p className="text-sm text-cyan-700">For cryptocurrency purchases and conversions, please use:</p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/finance/buy">
                  <Button className="bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-700 hover:to-cyan-800">
                    Buy Crypto (Transak)
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>

                <Link href="/finance/payment-method">
                  <Button variant="outline" className="border-cyan-300 text-cyan-700 hover:bg-cyan-50 bg-transparent">
                    Payment Methods
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
