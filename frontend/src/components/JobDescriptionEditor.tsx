import { useState } from 'react'
import { Sparkles, Loader2 } from 'lucide-react'
import type { JobDescriptionInput } from '@/types/job'

const PLACEHOLDER = `Paste the full job description here.

Example:
"We are looking for a Data Analyst to join our enterprise analytics team. You will build dashboards in Tableau and Power BI, write advanced SQL and Excel VBA macros to automate recurring reports..."`

interface JobDescriptionEditorProps {
  onSubmit: (input: JobDescriptionInput) => void
  isSubmitting: boolean
  errorMessage: string | null
}

export function JobDescriptionEditor({ onSubmit, isSubmitting, errorMessage }: JobDescriptionEditorProps) {
  const [title, setTitle] = useState('')
  const [company, setCompany] = useState('')
  const [description, setDescription] = useState('')
  const [touched, setTouched] = useState(false)

  const tooShort = description.trim().length > 0 && description.trim().length < 40

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault()
        setTouched(true)
        onSubmit({ title: title.trim(), company: company.trim(), description })
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="job-title" className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink/50">
            Job title
          </label>
          <input
            id="job-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Data Analyst"
            className="w-full rounded-sm border border-ink/20 bg-paper px-3 py-2.5 font-body text-sm text-ink placeholder:text-ink/35 focus:border-ink"
          />
        </div>
        <div>
          <label htmlFor="job-company" className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-ink/50">
            Company
          </label>
          <input
            id="job-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Cognizant"
            className="w-full rounded-sm border border-ink/20 bg-paper px-3 py-2.5 font-body text-sm text-ink placeholder:text-ink/35 focus:border-ink"
          />
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="job-description" className="font-mono text-[11px] uppercase tracking-wider text-ink/50">
            Job description
          </label>
          <span className="font-mono text-[11px] text-ink/35">{description.trim().length} chars</span>
        </div>
        <textarea
          id="job-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={PLACEHOLDER}
          rows={12}
          aria-describedby={tooShort ? 'job-description-hint' : undefined}
          aria-invalid={touched && tooShort}
          className={`w-full resize-y rounded-sm border bg-paper px-3.5 py-3 font-body text-sm leading-relaxed text-ink placeholder:text-ink/35 focus:border-ink ${
            touched && tooShort ? 'border-coral' : 'border-ink/20'
          }`}
        />
        {touched && tooShort && (
          <p id="job-description-hint" className="mt-1.5 font-body text-xs text-coral">
            Paste at least 40 characters so matching has enough context to work with.
          </p>
        )}
      </div>

      {errorMessage && (
        <p role="alert" className="rounded-sm border border-coral/40 bg-coral/5 px-3 py-2 font-body text-sm text-coral">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting || description.trim().length === 0}
        className="inline-flex items-center gap-2 rounded-sm border border-ink bg-ink px-5 py-2.5 font-body text-sm font-medium text-paper transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? <Loader2 size={16} className="animate-spin" aria-hidden="true" /> : <Sparkles size={16} aria-hidden="true" />}
        {isSubmitting ? 'Saving job\u2026' : 'Analyze match'}
      </button>
    </form>
  )
}
