import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { user_ids, title, message, type, action_url } = await request.json()

    // Validate input
    if (!user_ids || !Array.isArray(user_ids) || user_ids.length === 0) {
      return NextResponse.json({ error: "Invalid user_ids" }, { status: 400 })
    }

    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required" }, { status: 400 })
    }

    // Create notifications in database
    const notifications = user_ids.map((userId) => ({
      user_id: userId,
      title,
      message,
      type: type || "info",
      action_url,
      read: false,
      created_at: new Date().toISOString(),
    }))

    const { data: createdNotifications, error: dbError } = await supabase
      .from("notifications")
      .insert(notifications)
      .select()

    if (dbError) {
      console.error("Error creating notifications:", dbError)
      return NextResponse.json({ error: "Failed to create notifications" }, { status: 500 })
    }

    // Send push notifications if service is configured
    if (process.env.PUSH_NOTIFICATION_SERVICE_KEY) {
      await sendPushNotifications(user_ids, title, message, action_url)
    }

    // Send email notifications if enabled
    if (process.env.EMAIL_SERVICE_ENABLED === "true") {
      await sendEmailNotifications(user_ids, title, message, action_url)
    }

    return NextResponse.json({
      success: true,
      notifications_created: createdNotifications.length,
      push_sent: !!process.env.PUSH_NOTIFICATION_SERVICE_KEY,
      email_sent: process.env.EMAIL_SERVICE_ENABLED === "true",
    })
  } catch (error) {
    console.error("Error sending notifications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function sendPushNotifications(userIds: string[], title: string, message: string, actionUrl?: string) {
  try {
    // Get user push tokens from database
    const supabase = createClient()
    const { data: pushTokens } = await supabase
      .from("user_push_tokens")
      .select("push_token, platform")
      .in("user_id", userIds)
      .eq("active", true)

    if (!pushTokens || pushTokens.length === 0) return

    // Send to Firebase Cloud Messaging or similar service
    const payload = {
      notification: {
        title,
        body: message,
        click_action: actionUrl,
      },
      registration_ids: pushTokens.map((t) => t.push_token),
    }

    const response = await fetch("https://fcm.googleapis.com/fcm/send", {
      method: "POST",
      headers: {
        Authorization: `key=${process.env.PUSH_NOTIFICATION_SERVICE_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      console.error("Push notification failed:", await response.text())
    }
  } catch (error) {
    console.error("Error sending push notifications:", error)
  }
}

async function sendEmailNotifications(userIds: string[], title: string, message: string, actionUrl?: string) {
  try {
    // Get user email addresses
    const supabase = createClient()
    const { data: users } = await supabase.from("profiles").select("user_id, users(email)").in("user_id", userIds)

    if (!users || users.length === 0) return

    // Send emails using configured email service
    for (const user of users) {
      if (user.users?.email) {
        await sendEmail({
          to: user.users.email,
          subject: title,
          html: generateEmailTemplate(title, message, actionUrl),
        })
      }
    }
  } catch (error) {
    console.error("Error sending email notifications:", error)
  }
}

async function sendEmail({ to, subject, html }: { to: string; subject: string; html: string }) {
  // Integration with email service (SendGrid, Resend, etc.)
  const emailServiceUrl = process.env.EMAIL_SERVICE_URL
  const emailServiceKey = process.env.EMAIL_SERVICE_KEY

  if (!emailServiceUrl || !emailServiceKey) return

  await fetch(emailServiceUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${emailServiceKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM_ADDRESS || "noreply@luckylevel.com",
      to,
      subject,
      html,
    }),
  })
}

function generateEmailTemplate(title: string, message: string, actionUrl?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
    </head>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
        <h2 style="color: #333; margin-top: 0;">${title}</h2>
        <p style="color: #666; line-height: 1.6;">${message}</p>
        ${
          actionUrl
            ? `
          <div style="margin-top: 30px;">
            <a href="${actionUrl}" style="background: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block;">
              View Details
            </a>
          </div>
        `
            : ""
        }
      </div>
      <p style="color: #999; font-size: 12px; margin-top: 20px;">
        This email was sent from Lucky Level. If you no longer wish to receive these notifications, you can update your preferences in your account settings.
      </p>
    </body>
    </html>
  `
}
