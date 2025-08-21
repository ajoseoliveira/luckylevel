import { z } from "zod"

// Authentication schemas
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
})

export const signUpSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      "Password must contain at least one uppercase letter, one lowercase letter, and one number",
    ),
})

// Contact form schema
export const contactSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  contactType: z.string().min(1, "Please select a contact type"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be less than 1000 characters"),
})

// Profile edit schemas
export const profileSchema = z.object({
  full_name: z
    .string()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name must be less than 100 characters"),
  email: z.string().email("Please enter a valid email address"),
  title: z.string().min(2, "Title must be at least 2 characters").max(100, "Title must be less than 100 characters"),
  location: z
    .string()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must be less than 100 characters"),
  bio: z.string().max(500, "Bio must be less than 500 characters"),
  availability: z.string().min(1, "Please select availability status"),
})

export const experienceSchema = z.object({
  title: z
    .string()
    .min(2, "Job title must be at least 2 characters")
    .max(100, "Job title must be less than 100 characters"),
  company: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be less than 100 characters"),
  location: z
    .string()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must be less than 100 characters"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  current: z.boolean(),
  description: z.string().max(1000, "Description must be less than 1000 characters"),
})

export const educationSchema = z.object({
  school: z
    .string()
    .min(2, "School name must be at least 2 characters")
    .max(100, "School name must be less than 100 characters"),
  degree: z.string().min(2, "Degree must be at least 2 characters").max(100, "Degree must be less than 100 characters"),
  field: z
    .string()
    .min(2, "Field of study must be at least 2 characters")
    .max(100, "Field of study must be less than 100 characters"),
  startYear: z.string().min(4, "Start year must be 4 digits").max(4, "Start year must be 4 digits"),
  endYear: z.string().min(4, "End year must be 4 digits").max(4, "End year must be 4 digits"),
})

// Job posting schema
export const jobPostSchema = z.object({
  title: z
    .string()
    .min(5, "Job title must be at least 5 characters")
    .max(100, "Job title must be less than 100 characters"),
  description: z
    .string()
    .min(50, "Job description must be at least 50 characters")
    .max(5000, "Job description must be less than 5000 characters"),
  company_name: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name must be less than 100 characters"),
  location: z
    .string()
    .min(2, "Location must be at least 2 characters")
    .max(100, "Location must be less than 100 characters"),
  job_type: z.enum(["full-time", "part-time", "contract", "freelance"], {
    errorMap: () => ({ message: "Please select a valid job type" }),
  }),
  salary_min: z.number().min(0, "Minimum salary must be positive").optional(),
  salary_max: z.number().min(0, "Maximum salary must be positive").optional(),
  currency: z.string().length(3, "Currency must be 3 characters (e.g., USD)").optional(),
  requirements: z.string().max(2000, "Requirements must be less than 2000 characters").optional(),
  benefits: z.string().max(2000, "Benefits must be less than 2000 characters").optional(),
})

// Application schema
export const applicationSchema = z.object({
  cover_letter: z
    .string()
    .min(50, "Cover letter must be at least 50 characters")
    .max(2000, "Cover letter must be less than 2000 characters"),
  resume_url: z.string().url("Please provide a valid URL for your resume").optional(),
})

// Feed post schema
export const feedPostSchema = z.object({
  content: z
    .string()
    .min(10, "Post content must be at least 10 characters")
    .max(2000, "Post content must be less than 2000 characters"),
  post_type: z.enum(["text", "job", "service"], {
    errorMap: () => ({ message: "Please select a valid post type" }),
  }),
  job_title: z.string().max(100, "Job title must be less than 100 characters").optional(),
  company_name: z.string().max(100, "Company name must be less than 100 characters").optional(),
  location: z.string().max(100, "Location must be less than 100 characters").optional(),
  salary_min: z.number().min(0, "Minimum salary must be positive").optional(),
  salary_max: z.number().min(0, "Maximum salary must be positive").optional(),
  currency: z.string().length(3, "Currency must be 3 characters (e.g., USD)").optional(),
})

export type LoginFormData = z.infer<typeof loginSchema>
export type SignUpFormData = z.infer<typeof signUpSchema>
export type ContactFormData = z.infer<typeof contactSchema>
export type ProfileFormData = z.infer<typeof profileSchema>
export type ExperienceFormData = z.infer<typeof experienceSchema>
export type EducationFormData = z.infer<typeof educationSchema>
export type JobPostFormData = z.infer<typeof jobPostSchema>
export type ApplicationFormData = z.infer<typeof applicationSchema>
export type FeedPostFormData = z.infer<typeof feedPostSchema>
