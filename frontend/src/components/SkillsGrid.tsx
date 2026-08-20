import type { SkillGroup } from '@/types/resume'

export function SkillsGrid({ groups, highlight }: { groups: SkillGroup[]; highlight?: Set<string> }) {
  if (groups.length === 0) {
    return <p className="font-body text-sm text-ink/50">No skills were detected in this resume.</p>
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {groups.map((group) => (
        <div key={group.category}>
          <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-ink/45">{group.category}</p>
          <ul className="flex flex-wrap gap-1.5">
            {group.skills.map((skill) => {
              const isHighlighted = highlight?.has(skill.toLowerCase())
              return (
                <li
                  key={skill}
                  className={`rounded-sm border px-2.5 py-1 font-body text-sm ${
                    isHighlighted ? 'border-lime bg-lime/15 text-ink' : 'border-ink/15 text-ink/75'
                  }`}
                >
                  {skill}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
