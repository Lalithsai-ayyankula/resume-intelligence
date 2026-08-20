import { Check, X } from 'lucide-react'
import type { SkillComparisonRow } from '@/types/match'

export function SkillComparison({ rows }: { rows: SkillComparisonRow[] }) {
  return (
    <div className="overflow-hidden rounded-sm border border-line">
      <div className="grid grid-cols-[1fr] divide-y divide-line sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,1.4fr)] sm:divide-y-0">
        <div className="hidden bg-ink/[0.03] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ink/50 sm:block">Skill</div>
        <div className="hidden bg-ink/[0.03] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ink/50 sm:block">Resume evidence</div>
        <div className="hidden bg-ink/[0.03] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ink/50 sm:block">Job requirement</div>

        {rows.map((row) => (
          <div key={row.skill} className="contents">
            <div className="flex items-center gap-2 border-t border-line px-4 py-3 sm:border-t-0">
              {row.matched ? (
                <Check size={15} className="shrink-0 text-lime-dim" aria-label="Matched" />
              ) : (
                <X size={15} className="shrink-0 text-coral" aria-label="Missing" />
              )}
              <span className={`font-body text-sm font-medium ${row.matched ? 'text-ink' : 'text-ink/60'}`}>{row.skill}</span>
              {row.required && (
                <span className="rounded-sm border border-ink/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wide text-ink/40">
                  Required
                </span>
              )}
            </div>
            <div className="border-t border-line px-4 py-3 font-body text-sm text-ink/70 sm:border-t-0">
              {row.resumeEvidence ? (
                <span className="mark-match">{row.resumeEvidence}</span>
              ) : (
                <span className="mark-missing italic">Not found in resume</span>
              )}
            </div>
            <div className="border-t border-line px-4 py-3 font-mono text-[13px] leading-relaxed text-ink/60 sm:border-t-0">
              {row.jobEvidence}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
