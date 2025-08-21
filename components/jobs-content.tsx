"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { Plus, Search, Filter, Building2, MapPin, DollarSign, Clock, Briefcase } from "lucide-react"
import { BackButton } from "@/components/back-button"

interface Job {
  id: string
  title: string
  company_name: string
  location: string
  job_type: string
  salary_min?: number
  salary_max?: number
  currency: string
  created_at: string
  users: {
    full_name: string
    is_premium: boolean
  }
}

interface JobsContentProps {
  user: {
    id: string
    email?: string
  }
  userData: {
    full_name: string
    is_premium: boolean
  } | null
}

export function JobsContent({ user, userData }: JobsContentProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [jobTypeFilter, setJobTypeFilter] = useState("all")
  const [locationFilter, setLocationFilter] = useState("")

  useEffect(() => {
    fetchJobs()
  }, [searchTerm, jobTypeFilter, locationFilter])

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams()
      if (searchTerm) params.append("search", searchTerm)
      if (jobTypeFilter !== "all") params.append("job_type", jobTypeFilter)
      if (locationFilter) params.append("location", locationFilter)

      const response = await fetch(`/api/jobs?${params}`)
      const data = await response.json()

      if (response.ok) {
        setJobs(data.jobs || [])
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch jobs",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Error fetching jobs",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatSalary = (min?: number, max?: number, currency?: string) => {
    if (!min && !max) return "Salary not specified"

    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      minimumFractionDigits: 0,
    })

    if (min && max) {
      return `${formatter.format(min)} - ${formatter.format(max)}`
    } else if (min) {
      return `From ${formatter.format(min)}`
    } else if (max) {
      return `Up to ${formatter.format(max)}`
    }
    return ""
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto py-4 md:py-8 px-4 md:px-6">
        <BackButton href="/dashboard" label="Back to Dashboard" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 md:mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Job Opportunities</h1>
            <p className="text-base md:text-lg text-gray-600">
              Discover your next career opportunity or post a job to find talent.
            </p>
          </div>

          {userData?.is_premium && (
            <Button
              onClick={() => router.push("/jobs/create")}
              className="bg-cyan-600 hover:bg-cyan-700 flex items-center gap-2 w-full sm:w-auto"
            >
              <Plus className="w-4 h-4" />
              Post a Job
            </Button>
          )}
        </div>

        <Card className="mb-6 md:mb-8">
          <CardContent className="p-4 md:p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search jobs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-10 md:h-11"
                />
              </div>

              <Select value={jobTypeFilter} onValueChange={setJobTypeFilter}>
                <SelectTrigger className="h-10 md:h-11">
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="freelance">Freelance</SelectItem>
                </SelectContent>
              </Select>

              <Input
                placeholder="Location"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="h-10 md:h-11"
              />

              <Button variant="outline" className="flex items-center gap-2 bg-transparent h-10 md:h-11">
                <Filter className="w-4 h-4" />
                <span className="hidden sm:inline">More Filters</span>
                <span className="sm:hidden">Filters</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4 md:p-6">
                  <div className="h-4 bg-gray-200 rounded mb-4"></div>
                  <div className="h-3 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-gray-200 rounded w-16"></div>
                    <div className="h-6 bg-gray-200 rounded w-20"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {jobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 md:p-6">
                  <div className="flex items-start justify-between mb-3 md:mb-4 gap-2">
                    <h3 className="font-semibold text-base md:text-lg text-gray-900 line-clamp-2 flex-1">
                      {job.title}
                    </h3>
                    {job.users.is_premium && (
                      <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs flex-shrink-0">
                        Premium
                      </Badge>
                    )}
                  </div>

                  <div className="space-y-2 mb-3 md:mb-4">
                    <div className="flex items-center gap-2 text-gray-600">
                      <Building2 className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span className="text-xs md:text-sm truncate">{job.company_name}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span className="text-xs md:text-sm truncate">{job.location}</span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <DollarSign className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span className="text-xs md:text-sm truncate">
                        {formatSalary(job.salary_min, job.salary_max, job.currency)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-3 h-3 md:w-4 md:h-4 flex-shrink-0" />
                      <span className="text-xs md:text-sm">{new Date(job.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Badge variant="outline" className="capitalize text-xs w-fit">
                      <Briefcase className="w-3 h-3 mr-1" />
                      {job.job_type}
                    </Badge>

                    <Button size="sm" className="bg-cyan-600 hover:bg-cyan-700 w-full sm:w-auto text-xs md:text-sm">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {!loading && jobs.length === 0 && (
          <Card>
            <CardContent className="p-8 md:p-12 text-center">
              <Briefcase className="w-10 h-10 md:w-12 md:h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
              <p className="text-sm md:text-base text-gray-600 mb-4">
                {searchTerm || jobTypeFilter !== "all" || locationFilter
                  ? "Try adjusting your search criteria"
                  : "Be the first to post a job opportunity!"}
              </p>
              {userData?.is_premium && (
                <Button
                  onClick={() => router.push("/jobs/create")}
                  className="bg-cyan-600 hover:bg-cyan-700 w-full sm:w-auto"
                >
                  Post the First Job
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
