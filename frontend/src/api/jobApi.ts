import { apiClient } from './client'
import type { Job, JobDescriptionInput } from '@/types/job'

interface BackendJob {
  id: string
  title: string
  company?: string | null
  description: string
  structured_job: {
    required_skills: string[]
    preferred_skills: string[]
    keywords: string[]
  }
}

function toJob(job: BackendJob): Job {
  return {
    id: job.id,
    title: job.title,
    company: job.company ?? '',
    description: job.description,
    createdAt: new Date().toISOString(),
    extractedKeywords: job.structured_job.keywords,
    requiredSkills: job.structured_job.required_skills,
    preferredSkills: job.structured_job.preferred_skills,
  }
}

export const jobApi = {
  create: (input: JobDescriptionInput) => apiClient.post<BackendJob>('/api/jobs', input).then(toJob),
  get: (jobId: string) => apiClient.get<BackendJob>(`/api/jobs/${jobId}`).then(toJob),
}
