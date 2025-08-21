import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Edit, MapPin, Globe, Phone, Mail } from "lucide-react"
import Link from "next/link"
import { BackButton } from "@/components/back-button"

export default async function ProfilePage() {
  const supabase = createClient()

  let user = null
  let userData = null

  try {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()
    user = authUser

    if (user) {
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
      userData = data
    }
  } catch (error) {
    console.error("[v0] Profile page error:", error)
    // Use mock data when Supabase fails
    user = {
      id: "mock-user-id",
      email: "user@example.com",
      created_at: new Date().toISOString(),
    }
    userData = {
      full_name: "John Doe",
      bio: "Experienced developer passionate about creating amazing user experiences.",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      website: "https://johndoe.dev",
      is_premium: true,
      avatar_url: "/placeholder.svg?height=96&width=96",
      created_at: new Date().toISOString(),
    }
  }

  if (!user) {
    user = {
      id: "mock-user-id",
      email: "user@example.com",
      created_at: new Date().toISOString(),
    }
    userData = {
      full_name: "John Doe",
      bio: "Experienced developer passionate about creating amazing user experiences.",
      phone: "+1 (555) 123-4567",
      location: "San Francisco, CA",
      website: "https://johndoe.dev",
      is_premium: true,
      avatar_url: "/placeholder.svg?height=96&width=96",
      created_at: new Date().toISOString(),
    }
  }

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <BackButton href="/dashboard" label="Back to Dashboard" />

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
          <h1 className="text-xl md:text-2xl font-bold">Profile</h1>
          <Link href="/profile/edit">
            <Button className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto">
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 md:gap-6">
          {/* Profile Card */}
          <Card className="xl:col-span-1">
            <CardContent className="pt-4 md:pt-6">
              <div className="text-center space-y-3 md:space-y-4">
                <Avatar className="w-20 h-20 md:w-24 md:h-24 mx-auto">
                  <AvatarImage src={userData?.avatar_url || "/placeholder.svg?height=96&width=96"} />
                  <AvatarFallback className="text-xl md:text-2xl">
                    {userData?.full_name?.charAt(0) || user.email?.charAt(0)}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <h2 className="text-lg md:text-xl font-semibold">{userData?.full_name || "No name set"}</h2>
                  <p className="text-gray-600 text-sm md:text-base break-all">{user.email}</p>
                </div>

                <Badge variant={userData?.is_premium ? "default" : "secondary"} className="text-xs md:text-sm">
                  {userData?.is_premium ? "Premium" : "Free"} Account
                </Badge>

                {userData?.bio && (
                  <p className="text-xs md:text-sm text-gray-600 text-left px-2 md:px-0">{userData.bio}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Details Card */}
          <Card className="xl:col-span-2">
            <CardHeader className="pb-4 md:pb-6">
              <CardTitle className="text-lg md:text-xl">Personal Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <Mail className="w-4 h-4 md:w-5 md:h-5 text-gray-400 mt-1 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm font-medium text-gray-700">Email</p>
                      <p className="text-sm md:text-base text-gray-900 break-all">{user.email}</p>
                    </div>
                  </div>

                  {userData?.phone && (
                    <div className="flex items-start space-x-3">
                      <Phone className="w-4 h-4 md:w-5 md:h-5 text-gray-400 mt-1 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs md:text-sm font-medium text-gray-700">Phone</p>
                        <p className="text-sm md:text-base text-gray-900">{userData.phone}</p>
                      </div>
                    </div>
                  )}

                  {userData?.location && (
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-4 h-4 md:w-5 md:h-5 text-gray-400 mt-1 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs md:text-sm font-medium text-gray-700">Location</p>
                        <p className="text-sm md:text-base text-gray-900">{userData.location}</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {userData?.website && (
                    <div className="flex items-start space-x-3">
                      <Globe className="w-4 h-4 md:w-5 md:h-5 text-gray-400 mt-1 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs md:text-sm font-medium text-gray-700">Website</p>
                        <a
                          href={userData.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm md:text-base text-blue-600 hover:text-blue-700 break-all"
                        >
                          {userData.website}
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start space-x-3">
                    <div className="w-4 h-4 md:w-5 md:h-5 flex items-center justify-center mt-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs md:text-sm font-medium text-gray-700">Member Since</p>
                      <p className="text-sm md:text-base text-gray-900">
                        {new Date(userData?.created_at || user.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {(!userData?.full_name || !userData?.bio) && (
                <div className="mt-4 md:mt-6 p-3 md:p-4 bg-blue-50 rounded-lg">
                  <p className="text-blue-800 text-xs md:text-sm">
                    Complete your profile to get better job recommendations and increase your visibility to employers.
                  </p>
                  <Link href="/profile/edit">
                    <Button
                      size="sm"
                      className="mt-2 bg-blue-600 hover:bg-blue-700 w-full sm:w-auto text-xs md:text-sm"
                    >
                      Complete Profile
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
