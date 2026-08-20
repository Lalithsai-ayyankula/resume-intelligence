import { Pin } from 'lucide-react'
import type { Recommendation, RecommendationPriority } from '@/types/match'

const PRIORITY_ORDER: RecommendationPriority[] = ['high', 'medium', 'low']

const PRIORITY_META: Record<RecommendationPriority, { label: string; color: string; bg: string }> = {
  high: { label: 'High priority', color: 'text-coral', bg: 'bg-coral' },
  medium: { label: 'Medium priority', color: 'text-[#B87A1E]', bg: 'bg-[#FF9A5A]' },
  low: { label: 'Low priority', color: 'text-skyline-dim', bg: 'bg-skyline' },
}

export function RecommendationList({ recommendations }: { recommendations: Recommendation[] }) {
  const grouped = PRIORITY_ORDER.map((priority) => ({
    priority,
    items: recommendations.filter((r) => r.priority === priority),
  })).filter((g) => g.items.length > 0)

  if (recommendations.length === 0) {
    return <p className="font-body text-sm text-ink/50">No recommendations yet &mdash; run a match analysis first.</p>
  }

  return (
    <div className="space-y-8">
      {grouped.map((group) => {
        const meta = PRIORITY_META[group.priority]
        return (
          <div key={group.priority}>
            <p className="mb-3 flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink/50">
              <span className={`h-2 w-2 rounded-full ${meta.bg}`} aria-hidden="true" />
              {meta.label}
              <span className="text-ink/30">&middot; {group.items.length}</span>
            </p>
            <ul className="space-y-4">
              {group.items.map((rec) => (
                <li
                  key={rec.id}
                  className="relative rounded-sm border border-line bg-paper p-4 pl-5 shadow-sm animate-pin-drop"
                >
                  <Pin size={14} className={`absolute -left-1.5 -top-1.5 -rotate-45 ${meta.color} proof-pin`} aria-hidden="true" />
                  <p className="font-body text-[15px] font-medium leading-snug text-ink">{rec.recommendation}</p>
                  <p className="mt-1.5 font-body text-sm leading-relaxed text-ink/65">{rec.reason}</p>
                  <p className="mt-2 rounded-sm bg-ink/[0.04] px-2.5 py-1.5 font-mono text-[12px] leading-relaxed text-ink/55">
                    {rec.evidence}
                  </p>
                  {(rec.skillsToLearn?.length || rec.keywordsToAdd?.length) && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {rec.skillsToLearn?.map((skill) => (
                        <span key={skill} className="rounded-sm border border-coral/40 bg-coral/[0.06] px-2 py-0.5 font-mono text-[11px] text-coral">
                          learn: {skill}
                        </span>
                      ))}
                      {rec.keywordsToAdd?.map((kw) => (
                        <span key={kw} className="rounded-sm border border-skyline/40 bg-skyline/[0.06] px-2 py-0.5 font-mono text-[11px] text-skyline-dim">
                          add: {kw}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
