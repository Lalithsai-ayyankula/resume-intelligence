import type { ExperienceEntry } from '@/types/resume'

function formatRange(start: string, end: string) {
  return `${start} \u2192 ${end}`
}

export function ExperienceTimeline({ entries }: { entries: ExperienceEntry[] }) {
  if (entries.length === 0) {
    return <p className="font-body text-sm text-ink/50">No work experience was detected in this resume.</p>
  }
  return (
    <ol className="relative space-y-7 border-l border-line pl-6">
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span className="absolute -left-[26px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-paper bg-ink" aria-hidden="true" />
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="font-display text-base text-ink">{entry.role}</p>
            <p className="font-mono text-[11px] text-ink/45">{formatRange(entry.startDate, entry.endDate)}</p>
          </div>
          <p className="font-body text-sm text-ink/60">
            {entry.organization}
            {entry.location ? ` \u00b7 ${entry.location}` : ''}
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {entry.highlights.map((point, i) => (
              <li key={i} className="flex gap-2 font-body text-sm leading-relaxed text-ink/80">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink/40" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
