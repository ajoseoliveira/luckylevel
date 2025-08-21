"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { jobPostSchema, type JobPostFormData } from "@/lib/validations"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { MapPin, DollarSign, Briefcase, Users, FileText, CheckCircle, Loader2 } from "lucide-react"

interface CreateJobFormProps {
  user: {
    id: string
    email?: string
  }
  userData: {
    full_name: string
    is_premium: boolean
  }
}

export function CreateJobForm({ user, userData }: CreateJobFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [requirements, setRequirements] = useState<string[]>([])
  const [benefits, setBenefits] = useState<string[]>([])
  const [newRequirement, setNewRequirement] = useState("")
  const [newBenefit, setNewBenefit] = useState("")

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<JobPostFormData>({
    resolver: zodResolver(jobPostSchema),
    defaultValues: {
      currency: "USD",
      job_type: "full-time",
    },
  })

  const watchedJobType = watch("job_type")
  const watchedSalaryMin = watch("salary_min")
  const watchedSalaryMax = watch("salary_max")

  const addRequirement = () => {
    if (newRequirement.trim() && !requirements.includes(newRequirement.trim())) {
      const updatedRequirements = [...requirements, newRequirement.trim()]
      setRequirements(updatedRequirements)
      setValue("requirements", updatedRequirements.join("\n"))
      setNewRequirement("")
    }
  }

  const removeRequirement = (req: string) => {
    const updatedRequirements = requirements.filter((r) => r !== req)
    setRequirements(updatedRequirements)
    setValue("requirements", updatedRequirements.join("\n"))
  }

  const addBenefit = () => {
    if (newBenefit.trim() && !benefits.includes(newBenefit.trim())) {
      const updatedBenefits = [...benefits, newBenefit.trim()]
      setBenefits(updatedBenefits)
      setValue("benefits", updatedBenefits.join("\n"))
      setNewBenefit("")
    }
  }

  const removeBenefit = (benefit: string) => {
    const updatedBenefits = benefits.filter((b) => b !== benefit)
    setBenefits(updatedBenefits)
    setValue("benefits", updatedBenefits.join("\n"))
  }

  const onSubmit = async (data: JobPostFormData) => {
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          requirements: requirements,
          benefits: benefits,
        }),
      })

      if (response.ok) {
        toast({
          title: "Success!",
          description: "Your job posting has been created successfully.",
        })
        reset()
        setRequirements([])
        setBenefits([])
        router.push("/jobs")
      } else {
        const error = await response.json()
        toast({
          title: "Error",
          description: error.error || "Failed to create job posting",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 md:space-y-8">
      <div className="flex justify-end">
        <Badge variant="secondary" className="bg-cyan-100 text-cyan-800 w-fit">
          <Users className="w-4 h-4 mr-1" />
          Premium Feature
        </Badge>
      </div>

      <Card className="border-l-4 border-l-cyan-600">
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-cyan-700 text-base md:text-lg">
            <Briefcase className="w-4 h-4 md:w-5 md:h-5" />
            Job Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                Job Title *
              </Label>
              <Input
                id="title"
                {...register("title")}
                placeholder="e.g. Senior Frontend Developer"
                className="h-10 md:h-11"
              />
              {errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="company_name" className="text-sm font-medium text-gray-700">
                Company Name *
              </Label>
              <Input
                id="company_name"
                {...register("company_name")}
                placeholder="e.g. Tech Innovations Inc."
                className="h-10 md:h-11"
              />
              {errors.company_name && <p className="text-sm text-red-600">{errors.company_name.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <Label htmlFor="location" className="text-sm font-medium text-gray-700">
                Location *
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="location"
                  {...register("location")}
                  placeholder="e.g. San Francisco, CA or Remote"
                  className="h-10 md:h-11 pl-10"
                />
              </div>
              {errors.location && <p className="text-sm text-red-600">{errors.location.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="job_type" className="text-sm font-medium text-gray-700">
                Job Type *
              </Label>
              <Select value={watchedJobType} onValueChange={(value) => setValue("job_type", value as any)}>
                <SelectTrigger className="h-10 md:h-11">
                  <SelectValue placeholder="Select job type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>
              {errors.job_type && <p className="text-sm text-red-600">{errors.job_type.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-gray-700 text-base md:text-lg">
            <DollarSign className="w-4 h-4 md:w-5 md:h-5" />
            Compensation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salary_min" className="text-sm font-medium text-gray-700">
                Minimum Salary
              </Label>
              <Input
                id="salary_min"
                type="number"
                {...register("salary_min", { valueAsNumber: true })}
                placeholder="50000"
                className="h-10 md:h-11"
              />
              {errors.salary_min && <p className="text-sm text-red-600">{errors.salary_min.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="salary_max" className="text-sm font-medium text-gray-700">
                Maximum Salary
              </Label>
              <Input
                id="salary_max"
                type="number"
                {...register("salary_max", { valueAsNumber: true })}
                placeholder="80000"
                className="h-10 md:h-11"
              />
              {errors.salary_max && <p className="text-sm text-red-600">{errors.salary_max.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency" className="text-sm font-medium text-gray-700">
                Currency
              </Label>
              <Select value={watch("currency")} onValueChange={(value) => setValue("currency", value)}>
                <SelectTrigger className="h-10 md:h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD ($)</SelectItem>
                  <SelectItem value="EUR">EUR (€)</SelectItem>
                  <SelectItem value="BRL">BRL (R$)</SelectItem>
                  <SelectItem value="GBP">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(watchedSalaryMin || watchedSalaryMax) && (
            <div className="p-3 md:p-4 bg-gray-50 rounded-lg">
              <p className="text-xs md:text-sm text-gray-600">
                Salary Range Preview:{" "}
                <span className="font-medium text-gray-900">
                  {watchedSalaryMin && watchedSalaryMax
                    ? `$${watchedSalaryMin?.toLocaleString()} - $${watchedSalaryMax?.toLocaleString()}`
                    : watchedSalaryMin
                      ? `From $${watchedSalaryMin?.toLocaleString()}`
                      : watchedSalaryMax
                        ? `Up to $${watchedSalaryMax?.toLocaleString()}`
                        : ""}
                </span>
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-gray-700 text-base md:text-lg">
            <FileText className="w-4 h-4 md:w-5 md:h-5" />
            Job Description
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium text-gray-700">
              Detailed Description *
            </Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Provide a comprehensive description of the role, responsibilities, and what makes this opportunity exciting..."
              rows={6}
              className="resize-none"
            />
            {errors.description && <p className="text-sm text-red-600">{errors.description.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-gray-700 text-base md:text-lg">
            <CheckCircle className="w-4 h-4 md:w-5 md:h-5" />
            Requirements & Qualifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={newRequirement}
              onChange={(e) => setNewRequirement(e.target.value)}
              placeholder="Add a requirement (e.g., 3+ years React experience)"
              onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
              className="flex-1 h-10 md:h-11"
            />
            <Button
              type="button"
              onClick={addRequirement}
              variant="outline"
              className="w-full sm:w-auto bg-transparent"
            >
              Add
            </Button>
          </div>

          {requirements.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {requirements.map((req, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 cursor-pointer hover:bg-blue-200 text-xs"
                  onClick={() => removeRequirement(req)}
                >
                  {req} ×
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-4 md:pb-6">
          <CardTitle className="flex items-center gap-2 text-gray-700 text-base md:text-lg">
            <Users className="w-4 h-4 md:w-5 md:h-5" />
            Benefits & Perks
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              value={newBenefit}
              onChange={(e) => setNewBenefit(e.target.value)}
              placeholder="Add a benefit (e.g., Health insurance, Remote work)"
              onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addBenefit())}
              className="flex-1 h-10 md:h-11"
            />
            <Button type="button" onClick={addBenefit} variant="outline" className="w-full sm:w-auto bg-transparent">
              Add
            </Button>
          </div>

          {benefits.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {benefits.map((benefit, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-green-100 text-green-800 cursor-pointer hover:bg-green-200 text-xs"
                  onClick={() => removeBenefit(benefit)}
                >
                  {benefit} ×
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-4 md:pt-6 gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/jobs")}
          disabled={isSubmitting}
          className="w-full sm:w-auto order-2 sm:order-1"
        >
          Cancel
        </Button>

        <div className="flex flex-col sm:flex-row gap-3 order-1 sm:order-2">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => {
              toast({
                title: "Draft saved",
                description: "Your job posting has been saved as a draft.",
              })
            }}
            className="w-full sm:w-auto"
          >
            Save Draft
          </Button>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-cyan-600 hover:bg-cyan-700 min-w-[120px] w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Publishing...
              </>
            ) : (
              "Publish Job"
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
