export interface ApiError {
  code: string
  message: string
  detail?: string
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'unavailable'
  database: boolean
  timestamp: string
}

export type WorkspaceStage =
  | 'empty'
  | 'uploading'
  | 'parsing'
  | 'resume-ready'
  | 'job-ready'
  | 'analyzing'
  | 'results'
  | 'api-error'
  | 'service-unavailable'

export type NavSection = 'new' | 'resume' | 'job' | 'match' | 'recommendations'
