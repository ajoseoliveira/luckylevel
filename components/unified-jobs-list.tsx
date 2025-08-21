"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Building, DollarSign, Clock, ExternalLink } from "lucide-react"

interface Job {
  id: string
  title: string
  company: string
  location: string
  description: string
  salary_min?: number
  salary_max?: number
  remote: boolean
  posted_date: string
  source: "internal" | "greenhouse" | "lever"
  external_url?: string
}

export default function UnifiedJobsList({ sourceFilter: propSourceFilter }: { sourceFilter?: string }) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sourceFilter, setSourceFilter] = useState<string>(propSourceFilter || "all")
  const [locationFilter, setLocationFilter] = useState<string>("all")

  useEffect(() => {
    fetchJobs()
  }, [])

  useEffect(() => {
    if (propSourceFilter) {
      setSourceFilter(propSourceFilter)
    }
  }, [propSourceFilter])

  const fetchJobs = async () => {
    try {
      // Fetch internal jobs
      const internalResponse = await fetch("/api/jobs")
      const internalJobs = await internalResponse.json()

      // Fetch external jobs
      const externalResponse = await fetch("/api/external-jobs")
      const externalJobs = await externalResponse.json()

      // Combine and normalize jobs
      const allJobs = [
        ...internalJobs.map((job: any) => ({
          ...job,
          source: "internal" as const,
        })),
        ...externalJobs.map((job: any) => ({
          ...job,
          source: job.source as "greenhouse" | "lever",
        })),
      ]

      setJobs(allJobs)
    } catch (error) {
      console.error("Error fetching jobs:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSource = sourceFilter === "all" || job.source === sourceFilter
    const matchesLocation =
      locationFilter === "all" || job.location.toLowerCase().includes(locationFilter.toLowerCase())

    return matchesSearch && matchesSource && matchesLocation
  })

  const getSourceBadge = (source: string) => {
    const colors = {
      internal: "bg-blue-100 text-blue-800",
      greenhouse: "bg-green-100 text-green-800",
      lever: "bg-purple-100 text-purple-800",
    }

    const labels = {
      internal: "Interna",
      greenhouse: "Greenhouse",
      lever: "Lever",
    }

    return <Badge className={colors[source as keyof typeof colors]}>{labels[source as keyof typeof labels]}</Badge>
  }

  const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return null
    if (min && max) return `$${min.toLocaleString()} - $${max.toLocaleString()}`
    if (min) return `A partir de $${min.toLocaleString()}`
    return `Até $${max?.toLocaleString()}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR")
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {!propSourceFilter && (
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Buscar vagas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Select value={sourceFilter} onValueChange={setSourceFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Fonte" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as fontes</SelectItem>
              <SelectItem value="internal">Internas</SelectItem>
              <SelectItem value="greenhouse">Greenhouse</SelectItem>
              <SelectItem value="lever">Lever</SelectItem>
            </SelectContent>
          </Select>
          <Select value={locationFilter} onValueChange={setLocationFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Localização" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as localizações</SelectItem>
              <SelectItem value="remote">Remoto</SelectItem>
              <SelectItem value="san francisco">San Francisco</SelectItem>
              <SelectItem value="los angeles">Los Angeles</SelectItem>
              <SelectItem value="new york">New York</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="text-sm text-muted-foreground">{filteredJobs.length} vagas encontradas</div>

      <div className="space-y-4">
        {filteredJobs.map((job) => (
          <Card key={`${job.source}-${job.id}`} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Building className="h-4 w-4" />
                    {job.company}
                  </CardDescription>
                </div>
                {getSourceBadge(job.source)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                  {job.remote && (
                    <Badge variant="secondary" className="ml-1">
                      Remoto
                    </Badge>
                  )}
                </div>

                {formatSalary(job.salary_min, job.salary_max) && (
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    {formatSalary(job.salary_min, job.salary_max)}
                  </div>
                )}

                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {formatDate(job.posted_date)}
                </div>
              </div>

              <div className="flex gap-2">
                <Button className="flex-1">Ver Detalhes</Button>
                {job.source !== "internal" && job.external_url && (
                  <Button variant="outline" size="icon" asChild>
                    <a href={job.external_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredJobs.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Nenhuma vaga encontrada com os filtros aplicados.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
