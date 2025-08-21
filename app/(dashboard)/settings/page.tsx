import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Settings, Bell, Shield, User } from "lucide-react"
import { BackButton } from "@/components/back-button"

export default async function SettingsPage() {
  const supabase = createClient()

  let user = null

  try {
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()
    user = authUser
  } catch (error) {
    // Use mock data when Supabase fails
    user = {
      id: "mock-user-id",
      email: "user@example.com",
    }
  }

  if (!user) {
    user = {
      id: "mock-user-id",
      email: "user@example.com",
    }
  }

  return (
    <div className="p-4 md:p-8">
      <BackButton href="/dashboard" label="Back to Dashboard" />

      <div className="mb-6 md:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
          <div className="p-2 bg-blue-100 rounded-lg w-fit">
            <Settings className="h-5 w-5 md:h-6 md:w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Settings</h1>
            <p className="text-gray-600 text-sm md:text-base">Manage your account preferences and settings</p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
        {/* Account Settings */}
        <Card>
          <CardHeader className="pb-4 md:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <User className="h-4 w-4 md:h-5 md:w-5 text-blue-600" />
              <div>
                <CardTitle className="text-base md:text-lg">Account Settings</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Manage your account information and preferences
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="email-notifications" className="text-sm md:text-base font-medium">
                  Email Notifications
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Receive notifications via email</p>
              </div>
              <Switch id="email-notifications" defaultChecked />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="profile-visibility" className="text-sm md:text-base font-medium">
                  Public Profile
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Make your profile visible to other users</p>
              </div>
              <Switch id="profile-visibility" defaultChecked />
            </div>
            <div className="pt-2 md:pt-4">
              <Button variant="outline" className="w-full sm:w-auto text-sm md:text-base bg-transparent">
                Update Account
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Privacy Settings */}
        <Card>
          <CardHeader className="pb-4 md:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Shield className="h-4 w-4 md:h-5 md:w-5 text-green-600" />
              <div>
                <CardTitle className="text-base md:text-lg">Privacy Settings</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Control your privacy and data sharing preferences
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="data-sharing" className="text-sm md:text-base font-medium">
                  Data Sharing
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Allow anonymous usage data collection</p>
              </div>
              <Switch id="data-sharing" />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="marketing" className="text-sm md:text-base font-medium">
                  Marketing Communications
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Receive marketing emails and updates</p>
              </div>
              <Switch id="marketing" />
            </div>
            <div className="pt-2 md:pt-4">
              <Button variant="outline" className="w-full sm:w-auto text-sm md:text-base bg-transparent">
                Save Privacy Settings
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader className="pb-4 md:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Bell className="h-4 w-4 md:h-5 md:w-5 text-orange-600" />
              <div>
                <CardTitle className="text-base md:text-lg">Notification Settings</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Customize how you receive notifications
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="job-alerts" className="text-sm md:text-base font-medium">
                  Job Alerts
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Get notified about new job opportunities</p>
              </div>
              <Switch id="job-alerts" defaultChecked />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="message-notifications" className="text-sm md:text-base font-medium">
                  Message Notifications
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Get notified about new messages</p>
              </div>
              <Switch id="message-notifications" defaultChecked />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex-1">
                <Label htmlFor="application-updates" className="text-sm md:text-base font-medium">
                  Application Updates
                </Label>
                <p className="text-xs md:text-sm text-gray-600">Get notified about application status changes</p>
              </div>
              <Switch id="application-updates" defaultChecked />
            </div>
            <div className="pt-2 md:pt-4">
              <Button variant="outline" className="w-full sm:w-auto text-sm md:text-base bg-transparent">
                Update Notifications
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Account Actions */}
        <Card className="border-red-200">
          <CardHeader className="pb-4 md:pb-6">
            <CardTitle className="text-red-600 text-base md:text-lg">Danger Zone</CardTitle>
            <CardDescription className="text-xs md:text-sm">Irreversible account actions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 md:p-4 bg-red-50 rounded-lg gap-3">
              <div className="flex-1">
                <h3 className="font-medium text-red-800 text-sm md:text-base">Delete Account</h3>
                <p className="text-xs md:text-sm text-red-600">Permanently delete your account and all data</p>
              </div>
              <Button variant="destructive" size="sm" className="w-full sm:w-auto text-xs md:text-sm">
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
