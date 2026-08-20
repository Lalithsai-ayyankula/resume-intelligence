import { FilePlus2, FileText, ClipboardList, Target, ListChecks } from 'lucide-react'
import type { NavSection } from '@/types/common'

interface NavItem {
  id: NavSection
  label: string
  icon: typeof FileText
}

const NAV_ITEMS: NavItem[] = [
  { id: 'new', label: 'New Analysis', icon: FilePlus2 },
  { id: 'resume', label: 'Resume', icon: FileText },
  { id: 'job', label: 'Job Description', icon: ClipboardList },
  { id: 'match', label: 'Match Results', icon: Target },
  { id: 'recommendations', label: 'Recommendations', icon: ListChecks },
]

interface NavRailProps {
  active: NavSection
  onSelect: (section: NavSection) => void
  enabled: Record<NavSection, boolean>
}

export function NavRail({ active, onSelect, enabled }: NavRailProps) {
  return (
    <>
      {/* Desktop / tablet rail */}
      <nav
        aria-label="Workspace sections"
        className="sticky top-0 hidden h-screen w-[76px] shrink-0 flex-col items-center gap-1 border-r border-line bg-ink py-6 lg:flex xl:w-56 xl:items-stretch xl:px-3"
      >
        <div className="mb-6 flex w-full items-center gap-2 px-1 xl:px-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-lime font-display text-sm font-semibold text-ink">
            R
          </div>
          <span className="hidden font-display text-sm text-paper xl:inline">Resume Intelligence</span>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          const isEnabled = enabled[item.id]
          return (
            <button
              key={item.id}
              type="button"
              disabled={!isEnabled}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
              title={item.label}
              className={`group flex w-full items-center gap-3 rounded-sm px-2.5 py-2.5 text-left transition-colors xl:px-3 ${
                isActive ? 'bg-paper/10 text-lime' : 'text-paper/60 hover:bg-paper/5 hover:text-paper'
              } ${!isEnabled ? 'cursor-not-allowed opacity-35' : ''}`}
            >
              <Icon size={19} className="shrink-0" aria-hidden="true" />
              <span className="hidden font-body text-sm xl:inline">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Mobile bottom nav */}
      <nav
        aria-label="Workspace sections"
        className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-between border-t border-line-dark bg-ink px-1 pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = active === item.id
          const isEnabled = enabled[item.id]
          return (
            <button
              key={item.id}
              type="button"
              disabled={!isEnabled}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelect(item.id)}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 transition-colors ${
                isActive ? 'text-lime' : 'text-paper/55'
              } ${!isEnabled ? 'opacity-30' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span className="font-mono text-[9.5px] leading-none">{item.label.split(' ')[0]}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}
