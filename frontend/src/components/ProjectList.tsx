import { ExternalLink } from 'lucide-react'
import type { ProjectEntry } from '@/types/resume'

export function ProjectList({ projects }: { projects: ProjectEntry[] }) {
  if (projects.length === 0) {
    return <p className="font-body text-sm text-ink/50">No projects were detected in this resume.</p>
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        <article key={project.id} className="rounded-sm border border-line p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display text-base text-ink">{project.title}</p>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                className="text-ink/40 hover:text-ink"
                aria-label={`Open ${project.title} link`}
              >
                <ExternalLink size={14} />
              </a>
            )}
          </div>
          {project.dateRange && <p className="mt-0.5 font-mono text-[11px] text-ink/40">{project.dateRange}</p>}
          <p className="mt-2 font-body text-sm leading-relaxed text-ink/75">{project.description}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <li key={tech} className="rounded-sm border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60">
                {tech}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  )
}
