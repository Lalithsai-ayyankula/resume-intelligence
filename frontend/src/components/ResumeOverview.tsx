import { Mail, Phone, MapPin, Linkedin, Github, Globe, CheckCircle2 } from 'lucide-react'
import type { Resume } from '@/types/resume'
import { CollapsibleSection } from './CollapsibleSection'
import { SkillsGrid } from './SkillsGrid'
import { ExperienceTimeline } from './ExperienceTimeline'
import { ProjectList } from './ProjectList'
import { EducationList, CertificationList, AchievementList, LeadershipList } from './MiscLists'

export function ResumeOverview({ resume }: { resume: Resume }) {
  const { contact } = resume
  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl text-ink sm:text-3xl">{contact.name}</p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-body text-sm text-ink/65">
              <span className="inline-flex items-center gap-1.5">
                <Mail size={13} aria-hidden="true" /> {contact.email}
              </span>
              {contact.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={13} aria-hidden="true" /> {contact.phone}
                </span>
              )}
              {contact.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} aria-hidden="true" /> {contact.location}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-skyline">
              {contact.linkedin && (
                <span className="inline-flex items-center gap-1.5">
                  <Linkedin size={12} aria-hidden="true" /> {contact.linkedin}
                </span>
              )}
              {contact.github && (
                <span className="inline-flex items-center gap-1.5">
                  <Github size={12} aria-hidden="true" /> {contact.github}
                </span>
              )}
              {contact.portfolio && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe size={12} aria-hidden="true" /> {contact.portfolio}
                </span>
              )}
            </div>
          </div>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-sm border border-lime/60 bg-lime/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-ink">
            <CheckCircle2 size={13} className="text-lime-dim" aria-hidden="true" />
            Parsed clean
          </span>
        </div>

        <p className="max-w-2xl border-l-2 border-ink/15 pl-4 font-body text-[15px] italic leading-relaxed text-ink/75">
          {resume.summary}
        </p>
      </header>

      <div>
        <CollapsibleSection title="Skills" count={resume.skills.reduce((n, g) => n + g.skills.length, 0)}>
          <SkillsGrid groups={resume.skills} />
        </CollapsibleSection>
        <CollapsibleSection title="Experience" count={resume.experience.length}>
          <ExperienceTimeline entries={resume.experience} />
        </CollapsibleSection>
        <CollapsibleSection title="Projects" count={resume.projects.length}>
          <ProjectList projects={resume.projects} />
        </CollapsibleSection>
        <CollapsibleSection title="Education" count={resume.education.length}>
          <EducationList entries={resume.education} />
        </CollapsibleSection>
        <CollapsibleSection title="Certifications" count={resume.certifications.length} defaultOpen={false}>
          <CertificationList entries={resume.certifications} />
        </CollapsibleSection>
        <CollapsibleSection title="Achievements" count={resume.achievements.length} defaultOpen={false}>
          <AchievementList entries={resume.achievements} />
        </CollapsibleSection>
        <CollapsibleSection title="Leadership" count={resume.leadership.length} defaultOpen={false}>
          <LeadershipList entries={resume.leadership} />
        </CollapsibleSection>
      </div>
    </div>
  )
}
