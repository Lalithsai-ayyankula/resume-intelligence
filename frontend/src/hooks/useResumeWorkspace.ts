import { useCallback, useState } from 'react'
import { resumeApi } from '@/api/resumeApi'
import { jobApi } from '@/api/jobApi'
import { matchApi } from '@/api/matchApi'
import { ApiRequestError } from '@/api/client'
import { mockResume, mockJob, mockMatchResult, mockRecommendations } from '@/lib/mockData'
import { IS_MOCK_MODE } from '@/lib/env'
import type { Resume } from '@/types/resume'
import type { Job, JobDescriptionInput } from '@/types/job'
import type { MatchResult, Recommendation } from '@/types/match'
import type { WorkspaceStage } from '@/types/common'

const USING_MOCK_BACKEND = IS_MOCK_MODE

interface WorkspaceState {
  stage: WorkspaceStage
  resume: Resume | null
  job: Job | null
  match: MatchResult | null
  recommendations: Recommendation[]
  errorMessage: string | null
  uploadProgress: number
}

const initialState: WorkspaceState = {
  stage: 'empty',
  resume: null,
  job: null,
  match: null,
  recommendations: [],
  errorMessage: null,
  uploadProgress: 0,
}

async function withMockFallback<T>(mockValue: T, apiCall: () => Promise<T>): Promise<T> {
  if (USING_MOCK_BACKEND) {
    return mockValue
  }
  return apiCall()
}

export function useResumeWorkspace() {
  const [state, setState] = useState<WorkspaceState>(initialState)

  const reset = useCallback(() => setState(initialState), [])

  const uploadResume = useCallback(async (file: File) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!validTypes.includes(file.type) && !/\.(pdf|docx)$/i.test(file.name)) {
      setState((s) => ({ ...s, stage: 'api-error', errorMessage: 'Only PDF or DOCX files are supported. Choose a different file.' }))
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setState((s) => ({ ...s, stage: 'api-error', errorMessage: 'That file is larger than 10 MB. Compress it or export a smaller copy.' }))
      return
    }

    setState((s) => ({ ...s, stage: 'uploading', errorMessage: null, uploadProgress: 0 }))

    try {
      const resume = await withMockFallback(mockResume, () => resumeApi.upload(file))
      setState((s) => ({ ...s, stage: 'parsing', uploadProgress: 100 }))
      setState((s) => ({ ...s, stage: 'resume-ready', resume }))
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : 'Something went wrong while reading that file.'
      const stage: WorkspaceStage = err instanceof ApiRequestError && err.status === 503 ? 'service-unavailable' : 'api-error'
      setState((s) => ({ ...s, stage, errorMessage: message }))
    }
  }, [])

  const runAnalysis = useCallback(async (resumeIdOverride?: string, jobIdOverride?: string) => {
    setState((s) => ({ ...s, stage: 'analyzing', errorMessage: null }))
    try {
      const resumeId = resumeIdOverride ?? state.resume?.id ?? mockResume.id
      const jobId = jobIdOverride ?? state.job?.id ?? mockJob.id
      const match = await withMockFallback(mockMatchResult, () => matchApi.analyze(resumeId, jobId))
      const recommendations = await withMockFallback(mockRecommendations, () => matchApi.recommendations(match.id))
      setState((s) => ({ ...s, stage: 'results', match, recommendations }))
    } catch (err) {
      const message = err instanceof ApiRequestError ? err.message : 'Analysis could not be completed.'
      const stage: WorkspaceStage = err instanceof ApiRequestError && err.status === 503 ? 'service-unavailable' : 'api-error'
      setState((s) => ({ ...s, stage, errorMessage: message }))
    }
  }, [state.resume, state.job])

  const submitJobDescription = useCallback(
    async (input: JobDescriptionInput) => {
      if (!input.description.trim() || input.description.trim().length < 40) {
        setState((s) => ({ ...s, errorMessage: 'Paste the full job description (at least 40 characters) so matching has enough to work with.' }))
        return
      }
      setState((s) => ({ ...s, errorMessage: null }))
      try {
        const job = await withMockFallback({ ...mockJob, ...input }, () => jobApi.create(input))
        setState((s) => ({ ...s, stage: 'job-ready', job }))
        await runAnalysis(state.resume?.id, job.id)
      } catch (err) {
        const message = err instanceof ApiRequestError ? err.message : 'Could not save this job description.'
        const stage: WorkspaceStage = err instanceof ApiRequestError && err.status === 503 ? 'service-unavailable' : 'api-error'
        setState((s) => ({ ...s, stage, errorMessage: message }))
      }
    },
    [runAnalysis, state.resume],
  )

  const dismissError = useCallback(() => {
    setState((s) => ({ ...s, errorMessage: null }))
  }, [])

  const retryFromError = useCallback(() => {
    setState((s) => ({
      ...s,
      stage: s.job ? 'job-ready' : s.resume ? 'resume-ready' : 'empty',
      errorMessage: null,
    }))
  }, [])

  return { ...state, uploadResume, submitJobDescription, runAnalysis, reset, dismissError, retryFromError }
}
