"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Bell,
  Settings,
  ChevronDown,
  Search,
  Plus,
  Calendar,
  Send,
  Eye,
  MessageSquare,
  Building2,
  Edit,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { createClient } from "@/lib/supabase/client"

interface DashboardContentProps {
  user: {
    id: string
    email?: string
  }
  userData: {
    full_name: string
    avatar_url: string
    is_premium: boolean
  } | null
}

const DashboardContent = ({ user, userData }: DashboardContentProps) => {
  const router = useRouter()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [stats, setStats] = useState({
    interviewSchedule: 0,
    applicationSent: 0,
    profileViewed: 0,
    unreadMessages: 0,
  })
  const [notifications, setNotifications] = useState<any[]>([])
  const [companies, setCompanies] = useState<any[]>([])
  const [profileData, setProfileData] = useState<any>({
    profile: null,
    experience: [],
    education: [],
    skills: [],
  })

  useEffect(() => {
    const fetchDashboardData = async () => {
      const supabase = createClient()

      try {
        // Fetch applications count
        const { count: applicationsCount } = await supabase
          .from("applications")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)

        // Fetch job posts count (for interview schedule)
        const { count: jobPostsCount } = await supabase
          .from("job_posts")
          .select("*", { count: "exact", head: true })
          .eq("user_id", user.id)

        // Fetch unread notifications
        const { data: unreadNotifications, count: unreadCount } = await supabase
          .from("notifications")
          .select("*", { count: "exact" })
          .eq("user_id", user.id)
          .eq("read", false)

        // Fetch all notifications for the panel
        const { data: allNotifications } = await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(10)

        // Fetch companies from job posts
        const { data: jobPosts } = await supabase
          .from("job_posts")
          .select("company")
          .not("company", "is", null)
          .limit(10)

        // Process companies data
        const companyStats =
          jobPosts?.reduce((acc: any, post: any) => {
            if (post.company) {
              acc[post.company] = (acc[post.company] || 0) + 1
            }
            return acc
          }, {}) || {}

        const topCompanies = Object.entries(companyStats)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 3)
          .map(([name, count]) => ({
            name,
            vacancies: count,
            logo: `/generic-online-marketplace.png`,
          }))

        setStats({
          interviewSchedule: jobPostsCount || 0,
          applicationSent: applicationsCount || 0,
          profileViewed: Math.floor(Math.random() * 100) + 50, // Mock data for now
          unreadMessages: unreadCount || 0,
        })

        setNotifications(allNotifications || [])
        setCompanies(topCompanies)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        // Fallback to mock data
        setStats({
          interviewSchedule: 364,
          applicationSent: 62,
          profileViewed: 82,
          unreadMessages: 12,
        })
      }
    }

    const fetchProfileData = async () => {
      try {
        const response = await fetch("/api/user/profile")
        if (response.ok) {
          const data = await response.json()
          setProfileData(data)
        }
      } catch (error) {
        console.error("Error fetching profile data:", error)
      }
    }

    if (user?.id) {
      fetchDashboardData()
      fetchProfileData()
    }
  }, [user?.id])

  const vacancyData = [
    { day: "Mon", applicationsSent: 30, interviews: 15 },
    { day: "Tue", applicationsSent: 45, interviews: 8 },
    { day: "Wed", applicationsSent: 25, interviews: 20 },
    { day: "Thu", applicationsSent: 60, interviews: 35 },
    { day: "Fri", applicationsSent: 40, interviews: 12 },
    { day: "Sat", applicationsSent: 35, interviews: 25 },
    { day: "Sun", applicationsSent: 50, interviews: 30 },
  ]

  const maxValue = Math.max(...vacancyData.flatMap((d) => [d.applicationsSent, d.interviews]))

  const handleLogout = async () => {
    if (confirm("Are you sure you want to logout?")) {
      const supabase = createClient()
      await supabase.auth.signOut()
      router.push("/auth/login")
    }
  }

  const markNotificationAsRead = async (notificationId: string) => {
    const supabase = createClient()
    await supabase.from("notifications").update({ read: true }).eq("id", notificationId)

    // Update local state
    setNotifications((prev) => prev.map((notif) => (notif.id === notificationId ? { ...notif, read: true } : notif)))
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 md:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="relative flex-1 md:flex-none">
              <Search className="w-4 h-4 md:w-5 md:h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for a job"
                className="pl-9 md:pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-80 text-sm md:text-base"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    router.push(`/jobs?search=${e.currentTarget.value}`)
                  }
                }}
              />
            </div>
            <Button
              variant="outline"
              className="flex items-center gap-2 bg-transparent text-sm md:text-base px-3 md:px-4"
              onClick={() => router.push("/jobs")}
            >
              Jobs
              <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2 md:gap-4 justify-end">
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2"
              >
                <Bell className="w-4 h-4 md:w-5 md:h-5" />
                {stats.unreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 md:w-5 md:h-5 flex items-center justify-center">
                    {stats.unreadMessages}
                  </span>
                )}
              </Button>
            </div>

            <Button variant="ghost" size="sm" onClick={() => router.push("/settings")} className="p-2">
              <Settings className="w-4 h-4 md:w-5 md:h-5" />
            </Button>

            <div className="relative">
              <Button
                variant="ghost"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2 p-1"
              >
                <Avatar className="w-6 h-6 md:w-8 md:h-8">
                  <AvatarImage
                    src={userData?.avatar_url || profileData.profile?.avatar_url || "/angelica-illustration.png"}
                  />
                  <AvatarFallback>
                    {userData?.full_name?.charAt(0) || profileData.profile?.username?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
              </Button>

              {/* Profile Dropdown */}
              {showProfileDropdown && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                  <button
                    onClick={() => router.push("/profile")}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Profile
                  </button>
                  <button
                    onClick={() => router.push("/support")}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm"
                  >
                    <Settings className="w-4 h-4" />
                    Customer Services
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-red-600 text-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="flex-1 p-4 md:p-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Left Content */}
          <div className="flex-1 space-y-4 md:space-y-6">
            {/* Welcome Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-gray-600 text-xs md:text-sm">Thursday, August 3rd</p>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900">
                  Good Morning, {userData?.full_name || "User"}.
                </h2>
              </div>
              <Button
                onClick={() => router.push("/jobs/create")}
                className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2 text-sm md:text-base px-4 py-2 w-full sm:w-auto"
              >
                <Plus className="w-4 h-4" />
                Post a job
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
              <Card
                className="bg-gray-800 text-white cursor-pointer hover:bg-gray-700 transition-colors"
                onClick={() => router.push("/jobs")}
              >
                <CardContent className="p-4 md:p-6 flex items-center justify-between">
                  <div>
                    <p className="text-2xl md:text-3xl font-bold">{stats.interviewSchedule}</p>
                    <p className="text-gray-300 text-xs md:text-sm">Interview Schedule</p>
                  </div>
                  <Calendar className="w-6 h-6 md:w-8 md:h-8 text-gray-400" />
                </CardContent>
              </Card>

              <Card
                className="bg-blue-600 text-white cursor-pointer hover:bg-blue-700 transition-colors"
                onClick={() => router.push("/applications")}
              >
                <CardContent className="p-4 md:p-6 flex items-center justify-between">
                  <div>
                    <p className="text-2xl md:text-3xl font-bold">{stats.applicationSent}</p>
                    <p className="text-blue-100 text-xs md:text-sm">Application Sent</p>
                  </div>
                  <Send className="w-6 h-6 md:w-8 md:h-8 text-blue-200" />
                </CardContent>
              </Card>

              <Card
                className="bg-white border cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => router.push("/profile")}
              >
                <CardContent className="p-4 md:p-6 flex items-center justify-between">
                  <div>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900">{stats.profileViewed}</p>
                    <p className="text-gray-600 text-xs md:text-sm">Profile Viewed</p>
                  </div>
                  <Eye className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                </CardContent>
              </Card>

              <Card
                className="bg-white border cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => router.push("/messages")}
              >
                <CardContent className="p-4 md:p-6 flex items-center justify-between">
                  <div>
                    <p className="text-2xl md:text-3xl font-bold text-gray-900">{stats.unreadMessages}</p>
                    <p className="text-gray-600 text-xs md:text-sm">Unread Messages</p>
                  </div>
                  <MessageSquare className="w-6 h-6 md:w-8 md:h-8 text-blue-600" />
                </CardContent>
              </Card>
            </div>

            {/* Vacancy Statistics Chart */}
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 md:mb-6 gap-4">
                  <h3 className="text-base md:text-lg font-semibold">Vacancy Statistics</h3>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 text-xs md:text-sm">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-blue-600 rounded"></div>
                        <span>Application Sent</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-orange-500 rounded"></div>
                        <span>Interview</span>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="flex items-center gap-1 bg-transparent text-xs">
                      Monthly
                      <ChevronDown className="w-3 h-3 md:w-4 md:h-4" />
                    </Button>
                  </div>
                </div>

                {/* Chart */}
                <div className="h-48 md:h-64 flex items-end justify-between gap-1 md:gap-2 overflow-x-auto">
                  {vacancyData.map((data, index) => (
                    <div key={data.day} className="flex flex-col items-center gap-2 flex-1 min-w-0">
                      <div className="flex items-end gap-1 h-32 md:h-48">
                        <div
                          className="bg-blue-600 rounded-t"
                          style={{
                            height: `${(data.applicationsSent / maxValue) * 100}%`,
                            width: "16px",
                          }}
                        />
                        <div
                          className="bg-orange-500 rounded-t"
                          style={{
                            height: `${(data.interviews / maxValue) * 100}%`,
                            width: "16px",
                          }}
                        />
                      </div>
                      <span className="text-xs text-gray-600">{data.day}</span>
                    </div>
                  ))}
                </div>

                {/* Chart Legend */}
                <div className="mt-4 bg-gray-800 text-white p-3 rounded-lg text-xs md:text-sm">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4">
                    <span>📊 {stats.applicationSent} Application Sent</span>
                    <span>📅 {stats.interviewSchedule} Interview</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Most Viewed Company */}
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center justify-between mb-4 md:mb-6">
                  <h3 className="text-base md:text-lg font-semibold">Most Viewed Company</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-blue-600 text-xs md:text-sm"
                    onClick={() => router.push("/companies")}
                  >
                    See All
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {companies.length > 0 ? (
                    companies.map((company) => (
                      <div
                        key={company.name}
                        className="text-center p-3 md:p-4 border rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => router.push(`/companies/${company.name.toLowerCase().replace(/\s+/g, "-")}`)}
                      >
                        <div className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                          <Building2 className="w-5 h-5 md:w-6 md:h-6 text-gray-600" />
                        </div>
                        <h4 className="font-medium text-gray-900 text-sm md:text-base">{company.name}</h4>
                        <p className="text-xs md:text-sm text-gray-600">{company.vacancies} Vacancy</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3 w-full bg-transparent hover:bg-blue-50 text-xs md:text-sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            router.push(`/companies/${company.name.toLowerCase().replace(/\s+/g, "-")}/apply`)
                          }}
                        >
                          📤 Send Proposal
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center py-6 md:py-8 text-gray-500">
                      <Building2 className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-sm md:text-base">No companies found. Start by creating job posts!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Newsletter Signup */}
            <Card className="bg-gray-800 text-white">
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base md:text-lg font-semibold mb-2">Get Job Information Into Your Inbox!</h3>
                    <p className="text-gray-300 text-xs md:text-sm mb-4">
                      By input your email address we will send you the latest information
                    </p>
                    <Button
                      className="bg-white text-gray-900 hover:bg-gray-100 text-sm md:text-base w-full sm:w-auto"
                      onClick={() => router.push("/newsletter")}
                    >
                      Subscribe →
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar - Profile */}
          <div className="w-full lg:w-80 space-y-4 md:space-y-6">
            <Card>
              <CardContent className="p-4 md:p-6">
                <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                  <Avatar className="w-12 h-12 md:w-16 md:h-16">
                    <AvatarImage
                      src={userData?.avatar_url || profileData.profile?.avatar_url || "/angelica-illustration.png"}
                    />
                    <AvatarFallback>
                      {userData?.full_name?.charAt(0) || profileData.profile?.username?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm md:text-base truncate">
                      {userData?.full_name || profileData.profile?.username || "User"}
                    </h3>
                    <p className="text-gray-600 text-xs md:text-sm">
                      {profileData.experience?.[0]?.position || "Professional"}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-blue-600 text-white border-blue-600 hover:bg-blue-700 text-xs px-2 py-1 md:px-3 md:py-2"
                    onClick={() => router.push("/profile/edit")}
                  >
                    📝 Edit
                  </Button>
                </div>

                {/* Availability */}
                <div className="mb-4 md:mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 text-sm md:text-base">Availability</h4>
                    <Edit className="w-3 h-3 md:w-4 md:h-4 text-gray-400 cursor-pointer hover:text-gray-600" />
                  </div>
                  <Badge className="bg-green-100 text-green-800 text-xs">🟢 Available For Work</Badge>
                </div>

                {/* Experience */}
                <div className="mb-4 md:mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 text-sm md:text-base">Experience</h4>
                    <Edit
                      className="w-3 h-3 md:w-4 md:h-4 text-gray-400 cursor-pointer hover:text-gray-600"
                      onClick={() => router.push("/profile/edit")}
                    />
                  </div>
                  <div className="space-y-3">
                    {profileData.experience?.length > 0 ? (
                      profileData.experience.slice(0, 2).map((exp: any, index: number) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-6 h-6 md:w-8 md:h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 text-xs md:text-sm">💼</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-xs md:text-sm">{exp.position}</p>
                            <p className="text-gray-600 text-xs">{exp.company}</p>
                            <p className="text-gray-500 text-xs">
                              {exp.start_date ? new Date(exp.start_date).getFullYear() : "N/A"} -{" "}
                              {exp.is_current ? "Present" : exp.end_date ? new Date(exp.end_date).getFullYear() : "N/A"}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <p className="text-xs md:text-sm">No experience added yet</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 text-xs mt-1"
                          onClick={() => router.push("/profile/edit")}
                        >
                          Add Experience
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Education */}
                <div className="mb-4 md:mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 text-sm md:text-base">Education</h4>
                    <Edit
                      className="w-3 h-3 md:w-4 md:h-4 text-gray-400 cursor-pointer hover:text-gray-600"
                      onClick={() => router.push("/profile/edit")}
                    />
                  </div>
                  <div className="space-y-3">
                    {profileData.education?.length > 0 ? (
                      profileData.education.slice(0, 2).map((edu: any, index: number) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-6 h-6 md:w-8 md:h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-600 text-xs md:text-sm">🎓</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-xs md:text-sm">{edu.institution}</p>
                            <p className="text-gray-600 text-xs">
                              {edu.degree} {edu.field_of_study ? `- ${edu.field_of_study}` : ""}
                            </p>
                            <p className="text-gray-500 text-xs">
                              {edu.start_year || "N/A"} - {edu.is_current ? "Present" : edu.end_year || "N/A"}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <p className="text-xs md:text-sm">No education added yet</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 text-xs mt-1"
                          onClick={() => router.push("/profile/edit")}
                        >
                          Add Education
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 text-sm md:text-base">Skills</h4>
                    <Edit
                      className="w-3 h-3 md:w-4 md:h-4 text-gray-400 cursor-pointer hover:text-gray-600"
                      onClick={() => router.push("/profile/edit")}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1 md:gap-2">
                    {profileData.skills?.length > 0 ? (
                      profileData.skills.slice(0, 5).map((skill: any, index: number) => (
                        <Badge key={index} variant="secondary" className="bg-gray-100 text-gray-700 text-xs">
                          {skill.skill}
                        </Badge>
                      ))
                    ) : (
                      <div className="text-center py-2 text-gray-500 w-full">
                        <p className="text-xs md:text-sm">No skills added yet</p>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-600 text-xs mt-1"
                          onClick={() => router.push("/profile/edit")}
                        >
                          Add Skills
                        </Button>
                      </div>
                    )}
                    {profileData.skills?.length > 5 && (
                      <Badge variant="secondary" className="bg-gray-100 text-gray-700 text-xs">
                        +{profileData.skills.length - 5}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Notifications Panel */}
      {showNotifications && (
        <div className="fixed right-0 top-0 h-full w-full sm:w-80 bg-white shadow-xl border-l border-gray-200 z-50">
          <div className="p-4 md:p-6 border-b">
            <div className="flex items-center justify-between">
              <h3 className="text-base md:text-lg font-semibold">Notification</h3>
              <Button
                variant="ghost"
                size="sm"
                className="text-blue-600 text-xs md:text-sm"
                onClick={async () => {
                  const supabase = createClient()
                  await supabase.from("notifications").update({ read: true }).eq("user_id", user.id)
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
                }}
              >
                Mark all as read
              </Button>
            </div>
          </div>
          <div className="p-3 md:p-4 space-y-3 md:space-y-4 overflow-y-auto h-full">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer ${
                    !notification.read ? "bg-blue-50" : ""
                  }`}
                  onClick={() => markNotificationAsRead(notification.id)}
                >
                  <div className="w-6 h-6 md:w-8 md:h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    {notification.type === "application" && <Send className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />}
                    {notification.type === "review" && <Eye className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />}
                    {notification.type === "message" && (
                      <MessageSquare className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />
                    )}
                    {notification.type === "update" && <Settings className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />}
                    {notification.type === "rejected" && <Bell className="w-3 h-3 md:w-4 md:h-4 text-blue-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs md:text-sm font-medium text-gray-900">{notification.title}</p>
                    <p className="text-xs text-gray-600">{notification.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  {!notification.read && <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></div>}
                </div>
              ))
            ) : (
              <div className="text-center py-6 md:py-8 text-gray-500">
                <Bell className="w-10 h-10 md:w-12 md:h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm md:text-base">No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export { DashboardContent }
export default DashboardContent
