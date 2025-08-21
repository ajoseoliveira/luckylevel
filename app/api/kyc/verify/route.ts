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

    const formData = await request.formData()
    const documentType = formData.get("document_type") as string
    const documentFile = formData.get("document_file") as File
    const selfieFile = formData.get("selfie_file") as File
    const level = formData.get("level") as string

    // Validate input
    if (!documentType || !documentFile || !selfieFile || !level) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (!["1", "2", "3"].includes(level)) {
      return NextResponse.json({ error: "Invalid KYC level" }, { status: 400 })
    }

    // Upload files to secure storage
    const documentPath = `kyc/${user.id}/document_${Date.now()}.${documentFile.name.split(".").pop()}`
    const selfiePath = `kyc/${user.id}/selfie_${Date.now()}.${selfieFile.name.split(".").pop()}`

    const { error: documentUploadError } = await supabase.storage
      .from("kyc-documents")
      .upload(documentPath, documentFile)

    if (documentUploadError) {
      console.error("Document upload error:", documentUploadError)
      return NextResponse.json({ error: "Failed to upload document" }, { status: 500 })
    }

    const { error: selfieUploadError } = await supabase.storage.from("kyc-documents").upload(selfiePath, selfieFile)

    if (selfieUploadError) {
      console.error("Selfie upload error:", selfieUploadError)
      return NextResponse.json({ error: "Failed to upload selfie" }, { status: 500 })
    }

    // Create KYC verification record
    const { data: kycRecord, error: kycError } = await supabase
      .from("kyc_verifications")
      .insert({
        user_id: user.id,
        level: Number.parseInt(level),
        document_type: documentType,
        document_path: documentPath,
        selfie_path: selfiePath,
        status: "pending",
        submitted_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (kycError) {
      console.error("KYC record creation error:", kycError)
      return NextResponse.json({ error: "Failed to create KYC record" }, { status: 500 })
    }

    // Trigger automated verification if service is configured
    if (process.env.KYC_VERIFICATION_SERVICE_URL) {
      await triggerAutomatedVerification(kycRecord.id, documentPath, selfiePath)
    }

    return NextResponse.json({
      success: true,
      kyc_id: kycRecord.id,
      status: "pending",
      estimated_processing_time: "24-48 hours",
    })
  } catch (error) {
    console.error("Error in KYC verification:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function triggerAutomatedVerification(kycId: string, documentPath: string, selfiePath: string) {
  try {
    const verificationServiceUrl = process.env.KYC_VERIFICATION_SERVICE_URL
    const verificationServiceKey = process.env.KYC_VERIFICATION_SERVICE_KEY

    if (!verificationServiceUrl || !verificationServiceKey) return

    // Get signed URLs for the verification service
    const supabase = createClient()
    const { data: documentUrl } = await supabase.storage.from("kyc-documents").createSignedUrl(documentPath, 3600) // 1 hour expiry

    const { data: selfieUrl } = await supabase.storage.from("kyc-documents").createSignedUrl(selfiePath, 3600)

    if (!documentUrl || !selfieUrl) return

    // Send to verification service
    await fetch(verificationServiceUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${verificationServiceKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        kyc_id: kycId,
        document_url: documentUrl.signedUrl,
        selfie_url: selfieUrl.signedUrl,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/kyc/callback`,
      }),
    })
  } catch (error) {
    console.error("Error triggering automated verification:", error)
  }
}
