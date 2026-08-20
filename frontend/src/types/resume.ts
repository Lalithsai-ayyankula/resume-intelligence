export type ResumeParseStatus = 'pending' | 'parsing' | 'parsed' | 'failed'

export interface ContactInfo {
  name: string
  email: string
  phone?: string
  location?: string
  linkedin?: string
  github?: string
  portfolio?: string
}

export interface SkillGroup {
  category: string
  skills: string[]
}

export interface ProjectEntry {
  id: string
  title: string
  description: string
  technologies: string[]
  link?: string
  dateRange?: string
}

export interface ExperienceEntry {
  id: string
  role: string
  organization: string
  location?: string
  startDate: string
  endDate: string | 'Present'
  highlights: string[]
}

export interface EducationEntry {
  id: string
  institution: string
  degree: string
  fieldOfStudy?: string
  startDate: string
  endDate: string
  gpa?: string
}

export interface CertificationEntry {
  id: string
  name: string
  issuer: string
  date?: string
}

export interface AchievementEntry {
  id: string
  title: string
  description?: string
}

export interface LeadershipEntry {
  id: string
  role: string
  organization: string
  description?: string
}

export interface Resume {
  id: string
  fileName: string
  fileType: 'pdf' | 'docx'
  fileSizeBytes: number
  uploadedAt: string
  parseStatus: ResumeParseStatus
  parseError?: string
  contact: ContactInfo
  summary: string
  skills: SkillGroup[]
  projects: ProjectEntry[]
  experience: ExperienceEntry[]
  education: EducationEntry[]
  certifications: CertificationEntry[]
  achievements: AchievementEntry[]
  leadership: LeadershipEntry[]
}

export interface ResumeUploadResponse {
  success: boolean
  resume_id: string
  filename: string
  file_type: string
  character_count: number
  text: string
  structured_resume: {
    contact: ContactInfo
    summary?: string | null
    skills: Record<string, string[]>
    projects: Array<{ name: string; technologies: string[]; date?: string | null; description?: string | null; bullets: string[] }>
    experience: Array<{ job_title: string; company?: string | null; location?: string | null; start_date?: string | null; end_date?: string | null; bullets: string[] }>
    education: Array<{ degree: string; institution?: string | null; start_date?: string | null; end_date?: string | null; expected_graduation?: string | null; grade?: string | null }>
    certifications: Array<{ name: string; issuer?: string | null; date?: string | null }>
    achievements: string[]
    leadership: string[]
  }
}
