import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Trophy, Users, Briefcase, Star, Zap, Shield } from "lucide-react"

export default function PricingPage() {
  const plans = [
    {
      name: "Pro",
      price: "$29",
      period: "/month",
      description: "Gain access to exclusive job listings and personalized support.",
      icon: Trophy,
      popular: false,
      features: [
        "Unlimited job applications",
        "Priority support",
        "Advanced profile analytics",
        "Custom portfolio showcase",
        "Direct messaging with clients",
        "Basic project templates",
      ],
    },
    {
      name: "Elite",
      price: "$79",
      period: "/month",
      description: "Join a network of professionals and enjoy advanced features for job seekers.",
      icon: Users,
      popular: true,
      features: [
        "Everything in Pro",
        "Community creation & management",
        "Advanced networking tools",
        "Premium job matching algorithm",
        "Video portfolio uploads",
        "1-on-1 career coaching sessions",
        "Industry insights & reports",
        "Custom branding options",
      ],
    },
    {
      name: "Enterprise",
      price: "$199",
      period: "/month",
      description: "Transform your hiring process with comprehensive tools and community insights.",
      icon: Briefcase,
      popular: false,
      features: [
        "Everything in Elite",
        "Team collaboration tools",
        "Advanced analytics dashboard",
        "White-label solutions",
        "API access",
        "Dedicated account manager",
        "Custom integrations",
        "Priority feature requests",
        "Advanced security features",
      ],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        {/* Header Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Unlock Your Potential with Our Premium Plans
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Elevate your job search and connect with a thriving community of professionals.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {plans.map((plan, index) => {
            const IconComponent = plan.icon
            return (
              <Card
                key={plan.name}
                className={`relative transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                  plan.popular ? "border-2 border-primary shadow-lg" : "border border-border hover:border-primary/50"
                }`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
                    <Star className="w-3 h-3 mr-1" />
                    Most Popular
                  </Badge>
                )}

                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div
                      className={`p-3 rounded-full ${
                        plan.popular ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <IconComponent className="w-8 h-8" />
                    </div>
                  </div>
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-4xl font-bold text-primary">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                  <CardDescription className="text-sm mt-2">{plan.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-3">
                  {plan.features.map((feature, featureIndex) => (
                    <div key={featureIndex} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-foreground">{feature}</span>
                    </div>
                  ))}
                </CardContent>

                <CardFooter>
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? "bg-primary hover:bg-primary/90"
                        : "bg-secondary hover:bg-secondary/80 text-secondary-foreground"
                    }`}
                  >
                    Choose {plan.name}
                  </Button>
                </CardFooter>
              </Card>
            )
          })}
        </div>

        {/* Community Highlight Section */}
        <div className="bg-card rounded-2xl p-8 border border-border max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Users className="w-8 h-8 text-primary" />
              </div>
            </div>
            <h2 className="text-3xl font-bold mb-4">Join Our Premium Community</h2>
            <p className="text-muted-foreground text-lg">
              Connect with like-minded professionals, share insights, and grow your network in our exclusive premium
              members' forum.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="flex justify-center mb-3">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Instant Networking</h3>
              <p className="text-sm text-muted-foreground">Connect with professionals in your field instantly</p>
            </div>
            <div className="text-center">
              <div className="flex justify-center mb-3">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Exclusive Access</h3>
              <p className="text-sm text-muted-foreground">Access premium-only job opportunities and insights</p>
            </div>
            <div className="text-center">
              <div className="flex justify-center mb-3">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Expert Guidance</h3>
              <p className="text-sm text-muted-foreground">
                Get advice from industry experts and successful freelancers
              </p>
            </div>
          </div>

          <div className="text-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90">
              Start Your Premium Journey Today
            </Button>
          </div>
        </div>

        {/* Free vs Premium Comparison */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">Free vs Premium Features</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-2 border-muted">
              <CardHeader>
                <CardTitle className="text-xl">Free Plan</CardTitle>
                <CardDescription>Always available to everyone</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Job feed access</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Direct messaging</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Basic profile</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Limited applications</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle className="text-xl">Premium Plans</CardTitle>
                <CardDescription>Unlock your full potential</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary" />
                  <span>Everything in Free</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary" />
                  <span>
                    <strong>Community creation</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary" />
                  <span>Advanced analytics</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-primary" />
                  <span>Priority support</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
