"use client"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Phone, Video, Calendar, Clock, User } from "lucide-react"
import { Sidebar } from "@/components/sidebar"
import { useToast } from "@/hooks/use-toast"

interface Call {
  id: string
  type: "interview" | "screening" | "follow-up"
  company: string
  interviewer: string
  interviewer_avatar?: string
  position: string
  scheduled_date: string
  scheduled_time: string
  duration: string
  status: "upcoming" | "completed" | "missed"
  call_type: "video" | "phone"
  meeting_link?: string
}

export default function CallsPage() {
  const [calls, setCalls] = useState<Call[]>([])
  const [filter, setFilter] = useState<"all" | "upcoming" | "completed">("all")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    fetchCalls()
  }, [])

  const fetchCalls = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data: interviews, error } = await supabase
        .from("interviews")
        .select(`
          id,
          type,
          scheduled_at,
          duration_minutes,
          status,
          meeting_link,
          notes,
          jobs (
            title,
            company_name
          ),
          interviewer:users!interviews_interviewer_id_fkey (
            full_name,
            avatar_url
          )
        `)
        .eq("candidate_id", user.id)
        .order("scheduled_at", { ascending: true })

      if (error) throw error

      // Transform interviews data to calls format
      const transformedCalls: Call[] = (interviews || []).map((interview) => ({
        id: interview.id,
        type: interview.type as "interview" | "screening" | "follow-up",
        company: interview.jobs?.company_name || "Unknown Company",
        interviewer: interview.interviewer?.full_name || "Unknown Interviewer",
        interviewer_avatar: interview.interviewer?.avatar_url,
        position: interview.jobs?.title || "Unknown Position",
        scheduled_date: new Date(interview.scheduled_at).toLocaleDateString(),
        scheduled_time: new Date(interview.scheduled_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        duration: `${interview.duration_minutes || 60} min`,
        status:
          interview.status === "scheduled" ? "upcoming" : interview.status === "completed" ? "completed" : "missed",
        call_type: interview.meeting_link ? "video" : "phone",
        meeting_link: interview.meeting_link,
      }))

      setCalls(transformedCalls)
    } catch (error) {
      console.error("Error fetching calls:", error)
      toast({
        title: "Error",
        description: "Failed to load calls",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filteredCalls = calls.filter((call) => filter === "all" || call.status === filter)

  const handleJoinCall = (call: Call) => {
    if (call.meeting_link) {
      window.open(call.meeting_link, "_blank")
    } else {
      toast({
        title: "Calling",
        description: `Initiating call with ${call.interviewer}...`,
      })
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "missed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "interview":
        return "bg-purple-100 text-purple-800"
      case "screening":
        return "bg-orange-100 text-orange-800"
      case "follow-up":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />

      <div className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Calls & Interviews</h1>
            <p className="text-gray-600">Manage your scheduled calls and interviews</p>
          </div>

          <div className="mb-6 flex space-x-2">
            <Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
              All Calls
            </Button>
            <Button variant={filter === "upcoming" ? "default" : "outline"} onClick={() => setFilter("upcoming")}>
              Upcoming
            </Button>
            <Button variant={filter === "completed" ? "default" : "outline"} onClick={() => setFilter("completed")}>
              Completed
            </Button>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                      <div className="flex-1">
                        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCalls.map((call) => (
                <Card key={call.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={call.interviewer_avatar || "/placeholder.svg"} />
                          <AvatarFallback>
                            <User className="w-6 h-6" />
                          </AvatarFallback>
                        </Avatar>

                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <h3 className="font-semibold text-gray-900">{call.position}</h3>
                            <Badge className={getTypeColor(call.type)}>{call.type}</Badge>
                            <Badge className={getStatusColor(call.status)}>{call.status}</Badge>
                          </div>

                          <p className="text-sm text-gray-600 mb-1">
                            {call.company} • {call.interviewer}
                          </p>

                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{call.scheduled_date}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>{call.scheduled_time}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              {call.call_type === "video" ? (
                                <Video className="w-4 h-4" />
                              ) : (
                                <Phone className="w-4 h-4" />
                              )}
                              <span>{call.duration}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex space-x-2">
                        {call.status === "upcoming" && (
                          <Button onClick={() => handleJoinCall(call)}>
                            {call.call_type === "video" ? (
                              <>
                                <Video className="w-4 h-4 mr-2" />
                                Join Call
                              </>
                            ) : (
                              <>
                                <Phone className="w-4 h-4 mr-2" />
                                Call Now
                              </>
                            )}
                          </Button>
                        )}

                        {call.status === "missed" && <Button variant="outline">Reschedule</Button>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {filteredCalls.length === 0 && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Phone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No calls found</h3>
                    <p className="text-gray-600">
                      {filter === "all" ? "You don't have any scheduled calls yet." : `No ${filter} calls to show.`}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
