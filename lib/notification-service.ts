"use server"

import { createClient } from "@/lib/supabase/server"

export interface CreateNotificationParams {
  user_id: string
  type: "application" | "message" | "profile_view" | "interview" | "offer" | "connection" | "system"
  title: string
  message: string
  metadata?: {
    application_id?: string
    job_title?: string
    company_name?: string
    sender_name?: string
    sender_avatar?: string
    url?: string
  }
}

export async function createNotification(params: CreateNotificationParams) {
  try {
    const supabase = createClient()

    const { data: notification, error } = await supabase
      .from("notifications")
      .insert({
        user_id: params.user_id,
        type: params.type,
        title: params.title,
        message: params.message,
        metadata: params.metadata,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating notification:", error)
      return { success: false, error: error.message }
    }

    return { success: true, notification }
  } catch (error) {
    console.error("Error in createNotification:", error)
    return { success: false, error: "Failed to create notification" }
  }
}

export async function createApplicationNotification(
  userId: string,
  jobTitle: string,
  companyName: string,
  applicationId: string,
) {
  return createNotification({
    user_id: userId,
    type: "application",
    title: "Application Submitted",
    message: `Your application for ${jobTitle} at ${companyName} has been submitted successfully.`,
    metadata: {
      application_id: applicationId,
      job_title: jobTitle,
      company_name: companyName,
    },
  })
}

export async function createMessageNotification(
  userId: string,
  senderName: string,
  messagePreview: string,
  senderAvatar?: string,
) {
  return createNotification({
    user_id: userId,
    type: "message",
    title: `New message from ${senderName}`,
    message: messagePreview,
    metadata: {
      sender_name: senderName,
      sender_avatar: senderAvatar,
    },
  })
}

export async function createProfileViewNotification(userId: string, viewerCompany: string) {
  return createNotification({
    user_id: userId,
    type: "profile_view",
    title: "Profile Viewed",
    message: `Someone from ${viewerCompany} viewed your profile.`,
    metadata: {
      company_name: viewerCompany,
    },
  })
}

export async function createInterviewNotification(
  userId: string,
  jobTitle: string,
  companyName: string,
  interviewDate: string,
) {
  return createNotification({
    user_id: userId,
    type: "interview",
    title: "Interview Scheduled",
    message: `Your interview for ${jobTitle} at ${companyName} has been scheduled for ${interviewDate}.`,
    metadata: {
      job_title: jobTitle,
      company_name: companyName,
    },
  })
}

export async function createOfferNotification(
  userId: string,
  jobTitle: string,
  companyName: string,
  offerAmount?: number,
) {
  const message = offerAmount
    ? `You received a job offer for ${jobTitle} at ${companyName} with a salary of $${offerAmount.toLocaleString()}.`
    : `You received a job offer for ${jobTitle} at ${companyName}.`

  return createNotification({
    user_id: userId,
    type: "offer",
    title: "Job Offer Received",
    message,
    metadata: {
      job_title: jobTitle,
      company_name: companyName,
    },
  })
}

export async function createConnectionNotification(userId: string, connectionName: string) {
  return createNotification({
    user_id: userId,
    type: "connection",
    title: "New Connection",
    message: `${connectionName} wants to connect with you.`,
    metadata: {
      sender_name: connectionName,
    },
  })
}

export async function createSystemNotification(userId: string, title: string, message: string) {
  return createNotification({
    user_id: userId,
    type: "system",
    title,
    message,
  })
}
