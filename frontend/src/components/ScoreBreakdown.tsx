import { FileSearch } from 'lucide-react'
import type { ScoreComponent } from '@/types/match'

function barColor(score: number) {
  if (score >= 75) return 'bg-lime'
  if (score >= 50) return 'bg-[#FF9A5A]'
  return 'bg-coral'
}

interface ScoreBreakdownProps {
  components: ScoreComponent[]
  onShowEvidence: (component: ScoreComponent) => void
}

export function ScoreBreakdown({ components, onShowEvidence }: ScoreBreakdownProps) {
  return (
    <ul className="space-y-5">
      {components.map((c) => (
        <li key={c.key}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3">
            <p className="font-body text-sm font-medium text-ink">
              {c.label} <span className="font-mono text-[11px] font-normal text-ink/40">weight {Math.round(c.weight * 100)}%</span>
            </p>
            <span className="font-mono text-sm text-ink/70">{c.score}</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-ink/10">
            <div
              className={`h-full rounded-full ${barColor(c.score)} transition-[width] duration-700 ease-out`}
              style={{ width: `${c.score}%` }}
            />
          </div>
          <p className="mt-2 font-body text-sm leading-relaxed text-ink/70">{c.explanation}</p>
          <button
            type="button"
            onClick={() => onShowEvidence(c)}
            className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wide text-skyline hover:underline"
          >
            <FileSearch size={12} aria-hidden="true" />
            View evidence
          </button>
        </li>
      ))}
    </ul>
  )
}
