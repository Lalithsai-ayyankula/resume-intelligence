import { apiClient } from './client'
import type { MatchResult, Recommendation } from '@/types/match'

interface BackendMatch {
  id: string
  resume_id: string
  job_id: string
  overall_score: number
  skill_score: number
  experience_score: number
  project_score: number
  education_score: number
  keyword_score: number
  matched_skills: string[]
  missing_skills: string[]
  strengths: string[]
  weaknesses: string[]
  score_evidence?: Record<string, string[]>
}

interface BackendRecommendations {
  match_id: string
  recommendations: Array<{
    priority: 'high' | 'medium' | 'low'
    recommendation: string
    reason: string
    evidence: string[]
  }>
}

function toMatch(match: BackendMatch): MatchResult {
  const components = [
    ['skills', 'Skills', match.skill_score, 0.4],
    ['experience', 'Experience', match.experience_score, 0.2],
    ['projects', 'Projects', match.project_score, 0.2],
    ['education', 'Education', match.education_score, 0.1],
    ['keywords', 'Keywords', match.keyword_score, 0.1],
  ] as const

  return {
    id: match.id,
    resumeId: match.resume_id,
    jobId: match.job_id,
    status: 'complete',
    overallScore: match.overall_score,
    createdAt: new Date().toISOString(),
    components: components.map(([key, label, score, weight]) => ({
      key,
      label,
      score,
      weight,
      explanation: `${label} alignment score: ${score}/100, calculated by the backend from resume and job evidence.`,
      evidence: match.score_evidence?.[key] ?? ['Evidence details were not returned by this analysis.'],
    })),
    matchedSkills: match.matched_skills,
    missingSkills: match.missing_skills,
    strengths: match.strengths.map((statement, index) => ({ id: `strength-${index}`, statement, evidence: 'Backend match evidence' })),
    weaknesses: match.weaknesses.map((statement, index) => ({ id: `weakness-${index}`, statement, evidence: 'Backend match evidence' })),
    comparison: [...match.matched_skills.map((skill) => ({ skill, required: true, matched: true, resumeEvidence: 'Matched by backend skill comparison', jobEvidence: 'Matched job requirement' })), ...match.missing_skills.map((skill) => ({ skill, required: true, matched: false, jobEvidence: 'Missing job requirement' }))],
  }
}

export const matchApi = {
  analyze: (resumeId: string, jobId: string) =>
    apiClient.post<BackendMatch>('/api/matching/analyze', { resume_id: resumeId, job_id: jobId }, { timeoutMs: 30_000 }).then(toMatch),
  get: (matchId: string) => apiClient.get<BackendMatch>(`/api/matching/${matchId}`).then(toMatch),
  recommendations: (matchId: string) =>
    apiClient.post<BackendRecommendations>(`/api/recommendations/${matchId}`, undefined, { timeoutMs: 20_000 }).then((response) => response.recommendations.map((item, index): Recommendation => ({
      id: `recommendation-${index}`,
      priority: item.priority,
      recommendation: item.recommendation,
      reason: item.reason,
      evidence: item.evidence.join(' '),
    }))),
}
