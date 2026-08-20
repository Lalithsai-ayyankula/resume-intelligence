import { apiClient } from './client'
import type { Resume, ResumeUploadResponse } from '@/types/resume'

function toResume(response: ResumeUploadResponse): Resume {
  const profile = response.structured_resume
  const skills = Object.entries(profile?.skills ?? {}).flatMap(([category, values]) =>
    Array.isArray(values) ? [{ category, skills: values }] : [],
  )

  return {
    id: response.resume_id,
    fileName: response.filename,
    fileType: response.file_type === 'docx' ? 'docx' : 'pdf',
    fileSizeBytes: 0,
    uploadedAt: new Date().toISOString(),
    parseStatus: 'parsed',
    contact: {
      name: profile?.contact.name ?? 'Unknown candidate',
      email: profile?.contact.email ?? '',
      phone: profile?.contact.phone,
      location: profile?.contact.location,
      linkedin: profile?.contact.linkedin,
      github: profile?.contact.github,
    },
    summary: profile?.summary ?? '',
    skills,
    projects: (profile?.projects ?? []).map((project, index) => ({
      id: `project-${index}`,
      title: project.name,
      description: project.description ?? '',
      technologies: project.technologies,
      dateRange: project.date ?? undefined,
    })),
    experience: (profile?.experience ?? []).map((experience, index) => ({
      id: `experience-${index}`,
      role: experience.job_title,
      organization: experience.company ?? '',
      location: experience.location ?? undefined,
      startDate: experience.start_date ?? '',
      endDate: experience.end_date ?? '',
      highlights: experience.bullets,
    })),
    education: (profile?.education ?? []).map((education, index) => ({
      id: `education-${index}`,
      institution: education.institution ?? '',
      degree: education.degree,
      startDate: education.start_date ?? '',
      endDate: education.expected_graduation ?? education.end_date ?? '',
      gpa: education.grade ?? undefined,
    })),
    certifications: (profile?.certifications ?? []).map((certification, index) => ({
      id: `certification-${index}`,
      name: certification.name,
      issuer: certification.issuer ?? '',
      date: certification.date ?? undefined,
    })),
    achievements: (profile?.achievements ?? []).map((description, index) => ({
      id: `achievement-${index}`,
      title: description,
    })),
    leadership: (profile?.leadership ?? []).map((description, index) => ({
      id: `leadership-${index}`,
      role: description,
      organization: '',
    })),
  }
}

export const resumeApi = {
  upload: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.postForm<ResumeUploadResponse>('/api/resume/upload', formData, { timeoutMs: 30_000 }).then(toResume)
  },
  get: (resumeId: string) => apiClient.get<ResumeUploadResponse>(`/api/resume/${resumeId}`).then(toResume),
}
