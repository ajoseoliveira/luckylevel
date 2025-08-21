import { createClient } from "@/lib/supabase/server"
import { NextResponse, type NextRequest } from "next/server"

export async function GET() {
  try {
    const supabase = createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (profileError) {
      console.error("Error fetching profile:", profileError)
      return NextResponse.json({ error: "Profile not found" }, { status: 404 })
    }

    const { data: experience, error: expError } = await supabase
      .from("user_experience")
      .select("*")
      .eq("profile_id", profile.id)
      .order("start_date", { ascending: false })

    const { data: education, error: eduError } = await supabase
      .from("user_education")
      .select("*")
      .eq("profile_id", profile.id)
      .order("start_year", { ascending: false })

    const { data: skills, error: skillsError } = await supabase
      .from("user_skills")
      .select("*")
      .eq("profile_id", profile.id)

    if (expError || eduError || skillsError) {
      console.error("Error fetching user data:", { expError, eduError, skillsError })
    }

    return NextResponse.json({
      profile,
      experience: experience || [],
      education: education || [],
      skills: skills || [],
    })
  } catch (error) {
    console.error("Error fetching user profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profiles, error: profileError } = await supabase.from("profiles").select("id").eq("user_id", user.id)

    if (profileError) {
      console.error("Error fetching profile:", profileError)
      return NextResponse.json({ error: "Database error" }, { status: 500 })
    }

    let profile = profiles?.[0]

    if (!profile) {
      const { data: newProfile, error: createError } = await supabase
        .from("profiles")
        .insert({
          user_id: user.id,
          username: user.email?.split("@")[0] || "user",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select("id")
        .single()

      if (createError || !newProfile) {
        console.error("Error creating profile:", createError)
        return NextResponse.json({ error: "Failed to create profile" }, { status: 500 })
      }

      profile = newProfile
    }

    const body = await request.json()
    const { profile: profileData, experience, education, skills } = body

    const sanitizeDate = (dateValue: any) => {
      if (!dateValue || dateValue === "" || dateValue === "null" || dateValue === "undefined") {
        return null
      }

      // Handle partial dates (YYYY-MM format) by adding default day
      if (typeof dateValue === "string" && /^\d{4}-\d{2}$/.test(dateValue)) {
        return `${dateValue}-01` // Convert "2022-01" to "2022-01-01"
      }

      // Handle full dates or other valid formats
      return dateValue
    }

    const sanitizeNumber = (numberValue: any) => {
      if (!numberValue || numberValue === "" || numberValue === "null" || numberValue === "undefined") {
        return null
      }
      const parsed = Number.parseInt(numberValue)
      return isNaN(parsed) ? null : parsed
    }

    // Update main profile
    if (profileData) {
      const allowedProfileFields = {
        username: profileData.username,
        avatar_url: profileData.avatar_url,
      }

      // Remove undefined values
      const filteredProfile = Object.fromEntries(
        Object.entries(allowedProfileFields).filter(([_, value]) => value !== undefined),
      )

      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          ...filteredProfile,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)

      if (updateError) {
        console.error("Error updating profile:", updateError)
        return NextResponse.json({ error: "Failed to update profile" }, { status: 500 })
      }
    }

    // Update experience
    if (experience) {
      await supabase.from("user_experience").delete().eq("profile_id", profile.id)

      // Insert new experience
      if (experience.length > 0) {
        const validExperience = experience.filter((exp: any) => {
          // Check if required fields are present and not empty
          return exp.position && exp.position.trim() !== "" && exp.company && exp.company.trim() !== ""
        })

        if (validExperience.length > 0) {
          const experienceData = validExperience.map((exp: any) => ({
            profile_id: profile.id, // Use profile.id instead of user.id
            company: exp.company.trim(),
            position: exp.position.trim(),
            description: exp.description || null,
            start_date: sanitizeDate(exp.start_date || exp.startDate),
            end_date: sanitizeDate(exp.end_date || exp.endDate),
            is_current: exp.current || exp.is_current || false,
          }))

          const { error: expError } = await supabase.from("user_experience").insert(experienceData)

          if (expError) {
            console.error("Error updating experience:", expError)
            return NextResponse.json({ error: "Failed to update experience" }, { status: 500 })
          }
        }
      }
    }

    // Update education
    if (education) {
      await supabase.from("user_education").delete().eq("profile_id", profile.id)

      // Insert new education
      if (education.length > 0) {
        const validEducation = education.filter((edu: any) => {
          // Check if required fields are present and not empty
          return edu.institution && edu.institution.trim() !== "" && edu.degree && edu.degree.trim() !== ""
        })

        if (validEducation.length > 0) {
          const educationData = validEducation.map((edu: any) => ({
            profile_id: profile.id, // Use profile.id instead of user.id
            institution: edu.institution.trim(),
            degree: edu.degree.trim(),
            field_of_study: edu.field_of_study || edu.fieldOfStudy || null,
            start_year: sanitizeNumber(edu.start_year || edu.startYear),
            end_year: sanitizeNumber(edu.end_year || edu.endYear),
            is_current: edu.current || edu.is_current || false,
          }))

          const { error: eduError } = await supabase.from("user_education").insert(educationData)

          if (eduError) {
            console.error("Error updating education:", eduError)
            return NextResponse.json({ error: "Failed to update education" }, { status: 500 })
          }
        }
      }
    }

    // Update skills
    if (skills) {
      await supabase.from("user_skills").delete().eq("profile_id", profile.id)

      // Insert new skills
      if (skills.length > 0) {
        const validSkills = skills.filter((skill: any) => {
          const skillName = typeof skill === "string" ? skill : skill.skill_name || skill.name || skill.skill
          return skillName && skillName.trim() !== ""
        })

        if (validSkills.length > 0) {
          const skillsData = validSkills.map((skill: any) => ({
            profile_id: profile.id, // Use profile.id instead of user.id
            skill: (typeof skill === "string" ? skill : skill.skill_name || skill.name || skill.skill).trim(),
            level: typeof skill === "object" ? sanitizeNumber(skill.level || skill.proficiency_level) : 1,
          }))

          const { error: skillsError } = await supabase.from("user_skills").insert(skillsData)

          if (skillsError) {
            console.error("Error updating skills:", skillsError)
            return NextResponse.json({ error: "Failed to update skills" }, { status: 500 })
          }
        }
      }
    }

    return NextResponse.json({ success: true, message: "Profile updated successfully" })
  } catch (error) {
    console.error("Error updating user profile:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
