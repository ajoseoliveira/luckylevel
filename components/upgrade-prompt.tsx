import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Crown, ArrowRight } from "lucide-react"
import Link from "next/link"

interface UpgradePromptProps {
  feature: string
  description: string
  className?: string
}

export function UpgradePrompt({ feature, description, className = "" }: UpgradePromptProps) {
  return (
    <Card className={`border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 ${className}`}>
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          <Crown className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-xl">Premium Feature</CardTitle>
        <CardDescription>
          <strong>{feature}</strong> is available for premium members
        </CardDescription>
      </CardHeader>
      <CardContent className="text-center space-y-4">
        <p className="text-sm text-muted-foreground">{description}</p>
        <Link href="/pricing">
          <Button className="w-full bg-primary hover:bg-primary/90">
            Upgrade to Premium
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
