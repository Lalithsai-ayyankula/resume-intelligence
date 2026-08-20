import { useEffect, useState } from 'react'
import { AlertCircle, Database } from 'lucide-react'
import { useResumeWorkspace } from '@/hooks/useResumeWorkspace'
import { IS_MOCK_MODE } from '@/lib/env'
import { useToast } from '@/components/Toast'
import { NavRail } from '@/components/NavRail'
import { StatusBar } from '@/components/StatusBar'
import { FileDropzone } from '@/components/FileDropzone'
import { UploadStatus } from '@/components/UploadStatus'
import { EmptyState, ErrorState, LoadingState } from '@/components/states'
import { ResumeOverview } from '@/components/ResumeOverview'
import { JobDescriptionEditor } from '@/components/JobDescriptionEditor'
import { ScoreRing } from '@/components/ScoreRing'
import { ScoreBreakdown } from '@/components/ScoreBreakdown'
import { SkillComparison } from '@/components/SkillComparison'
import { StrengthsWeaknesses } from '@/components/StrengthsWeaknesses'
import { RecommendationList } from '@/components/RecommendationList'
import { EvidenceDrawer } from '@/components/EvidenceDrawer'
import { Tabs } from '@/components/Tabs'
import type { NavSection } from '@/types/common'
import type { ScoreComponent } from '@/types/match'

export function Workspace() {
  const workspace = useResumeWorkspace()
  const { push } = useToast()
  const [activeSection, setActiveSection] = useState<NavSection>('resume')
  const [evidenceTarget, setEvidenceTarget] = useState<ScoreComponent | null>(null)

  const hasResume = workspace.stage !== 'empty' && workspace.resume !== null
  const hasResults = workspace.stage === 'results' && workspace.match !== null

  const enabled: Record<NavSection, boolean> = {
    new: true,
    resume: true,
    job: !!workspace.resume,
    match: workspace.stage === 'analyzing' || hasResults,
    recommendations: hasResults,
  }

  // Auto-advance the visible section as the pipeline progresses so the person
  // watches the stage they just triggered rather than a static screen.
  useEffect(() => {
    if (workspace.stage === 'resume-ready' && activeSection === 'resume') {
      push('success', `Parsed ${workspace.resume?.contact.name ?? 'resume'} successfully.`)
      setActiveSection('job')
    }
    if (workspace.stage === 'analyzing') {
      setActiveSection('match')
    }
    if (workspace.stage === 'results') {
      push('success', 'Match analysis complete.')
    }
    if (workspace.stage === 'api-error' || workspace.stage === 'service-unavailable') {
      if (workspace.errorMessage) push('error', workspace.errorMessage)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace.stage])

  const handleReset = () => {
    workspace.reset()
    setActiveSection('resume')
  }

  const handleSelectSection = (section: NavSection) => {
    if (section === 'new') {
      handleReset()
      return
    }
    setActiveSection(section)
  }

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <NavRail active={activeSection} onSelect={handleSelectSection} enabled={enabled} />

      <div className="grid-texture flex min-h-screen flex-1 flex-col pb-16 lg:pb-0">
        <StatusBar
          stage={workspace.stage}
          overallScore={hasResults ? workspace.match!.overallScore : undefined}
          candidateName={workspace.resume?.contact.name}
          onReset={handleReset}
        />

        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-8 sm:px-8 sm:py-10">
          {activeSection === 'resume' && (
            <section aria-labelledby="resume-heading">
              <h1 id="resume-heading" className="mb-1 font-display text-2xl text-ink sm:text-3xl">
                Resume workspace
              </h1>
              <p className="mb-7 font-body text-sm text-ink/55">
                Upload a résumé to build a structured, explainable overview before matching it to a role.
              </p>

              {workspace.stage === 'empty' && <FileDropzone onFileSelected={workspace.uploadResume} />}

              {(workspace.stage === 'uploading' || workspace.stage === 'parsing') && (
                <UploadStatus stage={workspace.stage} progress={workspace.uploadProgress} fileName={workspace.resume?.fileName} />
              )}

              {workspace.stage === 'api-error' && !workspace.resume && (
                <ErrorState message={workspace.errorMessage ?? 'The résumé could not be processed.'} onRetry={handleReset} />
              )}

              {workspace.stage === 'service-unavailable' && !workspace.resume && (
                <ErrorState
                  variant="service"
                  message={workspace.errorMessage ?? 'The résumé service is temporarily unavailable. Try again shortly.'}
                  onRetry={handleReset}
                />
              )}

              {hasResume && workspace.resume && <ResumeOverview resume={workspace.resume} />}
            </section>
          )}

          {activeSection === 'job' && (
            <section aria-labelledby="job-heading">
              <h1 id="job-heading" className="mb-1 font-display text-2xl text-ink sm:text-3xl">
                Job description
              </h1>
              <p className="mb-7 font-body text-sm text-ink/55">
                Paste the role you're targeting. We'll compare it against the parsed résumé, evidence for evidence.
              </p>

              {!workspace.resume ? (
                <EmptyState
                  icon={<AlertCircle size={20} />}
                  title="Upload a résumé first"
                  description="Match analysis needs a parsed résumé before it can evaluate a job description."
                />
              ) : (
                <JobDescriptionEditor
                  onSubmit={workspace.submitJobDescription}
                  isSubmitting={workspace.stage === 'analyzing'}
                  errorMessage={workspace.stage !== 'analyzing' ? workspace.errorMessage : null}
                />
              )}
            </section>
          )}

          {activeSection === 'match' && (
            <section aria-labelledby="match-heading">
              <h1 id="match-heading" className="mb-1 font-display text-2xl text-ink sm:text-3xl">
                Match results
              </h1>
              <p className="mb-7 font-body text-sm text-ink/55">
                Every score ties back to a specific line in the résumé or the posting &mdash; no unexplained numbers.
              </p>

              {workspace.stage === 'analyzing' && <LoadingState label="Scoring the résumé against this role\u2026" />}

              {workspace.stage === 'api-error' && !hasResults && (
                <ErrorState message={workspace.errorMessage ?? 'Analysis failed.'} onRetry={workspace.retryFromError} />
              )}
              {workspace.stage === 'service-unavailable' && !hasResults && (
                <ErrorState
                  variant="service"
                  message={workspace.errorMessage ?? 'The matching service is temporarily unavailable.'}
                  onRetry={workspace.retryFromError}
                />
              )}

              {hasResults && workspace.match && (
                <div className="space-y-10">
                  <div className="flex flex-col items-center gap-8 rounded-sm border border-line bg-ink/[0.02] px-6 py-8 sm:flex-row sm:justify-center sm:gap-14">
                    <ScoreRing score={workspace.match.overallScore} />
                    <ul className="flex flex-wrap justify-center gap-x-8 gap-y-4 sm:justify-start">
                      {workspace.match.components.map((c) => (
                        <li key={c.key} className="text-center sm:text-left">
                          <p className="font-mono text-[11px] uppercase tracking-wide text-ink/45">{c.label}</p>
                          <p className="font-display text-xl text-ink">{c.score}</p>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Tabs
                    defaultTab="breakdown"
                    tabs={[
                      {
                        id: 'breakdown',
                        label: 'Score breakdown',
                        content: <ScoreBreakdown components={workspace.match.components} onShowEvidence={setEvidenceTarget} />,
                      },
                      {
                        id: 'comparison',
                        label: 'Evidence comparison',
                        content: <SkillComparison rows={workspace.match.comparison} />,
                      },
                      {
                        id: 'strengths',
                        label: 'Strengths & weaknesses',
                        content: <StrengthsWeaknesses strengths={workspace.match.strengths} weaknesses={workspace.match.weaknesses} />,
                      },
                    ]}
                  />
                </div>
              )}
            </section>
          )}

          {activeSection === 'recommendations' && (
            <section aria-labelledby="rec-heading">
              <h1 id="rec-heading" className="mb-1 font-display text-2xl text-ink sm:text-3xl">
                Recommendations
              </h1>
              <p className="mb-7 font-body text-sm text-ink/55">
                Ranked by impact on this specific role, each tied to what's missing or weak in the evidence above.
              </p>
              <RecommendationList recommendations={workspace.recommendations} />
            </section>
          )}
        </main>

        {IS_MOCK_MODE && (
          <footer className="mx-auto flex w-full max-w-4xl items-center gap-2 px-5 py-4 font-mono text-[10px] uppercase tracking-wide text-ink/30 sm:px-8">
            <Database size={11} aria-hidden="true" />
            Local mock data mode &mdash; connect a backend via VITE_API_BASE_URL for live analysis.
          </footer>
        )}
      </div>

      <EvidenceDrawer
        open={!!evidenceTarget}
        title={evidenceTarget?.label ?? ''}
        subtitle={evidenceTarget ? `Score ${evidenceTarget.score} / 100` : undefined}
        evidence={evidenceTarget?.evidence ?? []}
        onClose={() => setEvidenceTarget(null)}
      />
    </div>
  )
}
