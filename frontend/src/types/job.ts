export interface JobDescriptionInput {
  title: string
  company: string
  description: string
}

export interface Job extends JobDescriptionInput {
  id: string
  createdAt: string
  extractedKeywords: string[]
  requiredSkills: string[]
  preferredSkills: string[]
}
