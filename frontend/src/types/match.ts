export type ScoreComponentKey = 'skills' | 'experience' | 'projects' | 'education' | 'keywords'

export interface ScoreComponent {
  key: ScoreComponentKey
  label: string
  score: number
  weight: number
  explanation: string
  evidence: string[]
}

export interface SkillComparisonRow {
  skill: string
  required: boolean
  matched: boolean
  resumeEvidence?: string
  jobEvidence: string
}

export interface StrengthWeakness {
  id: string
  statement: string
  evidence: string
}

export type MatchStatus = 'pending' | 'analyzing' | 'complete' | 'failed'

export interface MatchResult {
  id: string
  resumeId: string
  jobId: string
  status: MatchStatus
  overallScore: number
  createdAt: string
  components: ScoreComponent[]
  matchedSkills: string[]
  missingSkills: string[]
  strengths: StrengthWeakness[]
  weaknesses: StrengthWeakness[]
  comparison: SkillComparisonRow[]
}

export type RecommendationPriority = 'high' | 'medium' | 'low'

export interface Recommendation {
  id: string
  priority: RecommendationPriority
  recommendation: string
  reason: string
  evidence: string
  skillsToLearn?: string[]
  keywordsToAdd?: string[]
}
