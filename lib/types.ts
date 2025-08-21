export interface User {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  job_title?: string
  location?: string
  availability?: string
  created_at: string
  updated_at: string
}

export interface Company {
  id: string
  name: string
  logo_url?: string
  industry?: string
  vacancy_count: number
  created_at: string
}

export interface Job {
  id: string
  company_id: string
  title: string
  description?: string
  location?: string
  salary_range?: string
  job_type: string
  status: string
  created_at: string
  company?: Company
}

export interface Application {
  id: string
  user_id: string
  job_id: string
  status: string
  applied_at: string
  updated_at: string
  job?: Job
}

export interface Interview {
  id: string
  application_id: string
  user_id: string
  scheduled_at?: string
  status: string
  interview_type: string
  created_at: string
}

export interface Message {
  id: string
  user_id: string
  sender_name?: string
  sender_avatar?: string
  content: string
  is_read: boolean
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: string
  title: string
  message?: string
  is_read: boolean
  created_at: string
}

export interface ProfileView {
  id: string
  user_id: string
  viewer_company?: string
  viewed_at: string
}

export interface UserExperience {
  id: string
  user_id: string
  title: string
  company: string
  location?: string
  start_date?: string
  end_date?: string
  is_current: boolean
  duration?: string
  created_at: string
}

export interface UserEducation {
  id: string
  user_id: string
  institution: string
  degree: string
  field_of_study?: string
  start_year?: number
  end_year?: number
  duration?: string
  created_at: string
}

export interface UserSkill {
  id: string
  user_id: string
  skill_name: string
  skill_type: string
  created_at: string
}

export interface DashboardStats {
  interviewsScheduled: number
  applicationsSent: number
  profileViewed: number
  unreadMessages: number
}

export interface VacancyStats {
  day: string
  applicationsSent: number
  interviews: number
}
