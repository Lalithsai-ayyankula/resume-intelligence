import type { EducationEntry, CertificationEntry, AchievementEntry, LeadershipEntry } from '@/types/resume'

export function EducationList({ entries }: { entries: EducationEntry[] }) {
  if (entries.length === 0) return <p className="font-body text-sm text-ink/50">No education history was detected.</p>
  return (
    <ul className="space-y-4">
      {entries.map((edu) => (
        <li key={edu.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            <p className="font-display text-base text-ink">{edu.institution}</p>
            <p className="font-body text-sm text-ink/60">
              {edu.degree}
              {edu.fieldOfStudy ? `, ${edu.fieldOfStudy}` : ''}
              {edu.gpa ? ` \u00b7 GPA ${edu.gpa}` : ''}
            </p>
          </div>
          <p className="font-mono text-[11px] text-ink/45">
            {edu.startDate} \u2192 {edu.endDate}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function CertificationList({ entries }: { entries: CertificationEntry[] }) {
  if (entries.length === 0) return <p className="font-body text-sm text-ink/50">No certifications were detected.</p>
  return (
    <ul className="space-y-2.5">
      {entries.map((cert) => (
        <li key={cert.id} className="flex flex-wrap items-baseline justify-between gap-x-4">
          <p className="font-body text-sm text-ink/80">
            {cert.name} <span className="text-ink/45">&middot; {cert.issuer}</span>
          </p>
          {cert.date && <p className="font-mono text-[11px] text-ink/40">{cert.date}</p>}
        </li>
      ))}
    </ul>
  )
}

export function AchievementList({ entries }: { entries: AchievementEntry[] }) {
  if (entries.length === 0) return <p className="font-body text-sm text-ink/50">No achievements were detected.</p>
  return (
    <ul className="space-y-2.5">
      {entries.map((item) => (
        <li key={item.id}>
          <p className="font-body text-sm text-ink/80">{item.title}</p>
          {item.description && <p className="font-body text-xs text-ink/50">{item.description}</p>}
        </li>
      ))}
    </ul>
  )
}

export function LeadershipList({ entries }: { entries: LeadershipEntry[] }) {
  if (entries.length === 0) return <p className="font-body text-sm text-ink/50">No leadership roles were detected.</p>
  return (
    <ul className="space-y-2.5">
      {entries.map((item) => (
        <li key={item.id}>
          <p className="font-body text-sm text-ink/80">
            {item.role} <span className="text-ink/45">&middot; {item.organization}</span>
          </p>
          {item.description && <p className="font-body text-xs text-ink/50">{item.description}</p>}
        </li>
      ))}
    </ul>
  )
}
