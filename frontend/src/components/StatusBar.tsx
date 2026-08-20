import { RotateCcw } from 'lucide-react'
import type { WorkspaceStage } from '@/types/common'

const STAGE_LABEL: Record<WorkspaceStage, string> = {
  empty: 'Awaiting resume',
  uploading: 'Uploading',
  parsing: 'Parsing resume',
  'resume-ready': 'Resume parsed',
  'job-ready': 'Job description ready',
  analyzing: 'Analyzing match',
  results: 'Analysis complete',
  'api-error': 'Error',
  'service-unavailable': 'Service unavailable',
}

function scoreTone(score: number) {
  if (score >= 75) return 'text-lime-dim'
  if (score >= 50) return 'text-[#B87A1E]'
  return 'text-coral'
}

export function StatusBar({
  stage,
  overallScore,
  candidateName,
  onReset,
}: {
  stage: WorkspaceStage
  overallScore?: number
  candidateName?: string
  onReset: () => void
}) {
  return (
    <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-paper/90 px-5 py-3 backdrop-blur sm:px-8">
      <div className="min-w-0">
        <p className="truncate font-display text-sm text-ink sm:text-base">
          {candidateName ?? 'Resume Intelligence Engine'}
        </p>
        <p className="font-mono text-[11px] uppercase tracking-wide text-ink/45">{STAGE_LABEL[stage]}</p>
      </div>

      <div className="flex items-center gap-4">
        {typeof overallScore === 'number' && (
          <div className="text-right">
            <p className={`font-display text-xl leading-none ${scoreTone(overallScore)}`}>{overallScore}</p>
            <p className="font-mono text-[10px] uppercase tracking-wide text-ink/40">match</p>
          </div>
        )}
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-sm border border-ink/15 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wide text-ink/60 hover:border-ink hover:text-ink"
        >
          <RotateCcw size={12} aria-hidden="true" />
          <span className="hidden sm:inline">New analysis</span>
        </button>
      </div>
    </div>
  )
}
