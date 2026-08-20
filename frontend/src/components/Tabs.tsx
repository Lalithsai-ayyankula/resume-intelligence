import { useState } from 'react'
import type { ReactNode } from 'react'

interface Tab {
  id: string
  label: string
  content: ReactNode
}

export function Tabs({ tabs, defaultTab }: { tabs: Tab[]; defaultTab?: string }) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id)

  return (
    <div>
      <div role="tablist" aria-label="Sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-line scrollbar-thin">
        {tabs.map((tab) => {
          const isActive = tab.id === active
          return (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              onClick={() => setActive(tab.id)}
              className={`shrink-0 whitespace-nowrap border-b-2 px-3.5 py-2.5 font-body text-sm font-medium transition-colors ${
                isActive ? 'border-ink text-ink' : 'border-transparent text-ink/45 hover:text-ink/70'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
      {tabs.map((tab) => (
        <div key={tab.id} role="tabpanel" id={`panel-${tab.id}`} aria-labelledby={`tab-${tab.id}`} hidden={tab.id !== active}>
          {tab.id === active && tab.content}
        </div>
      ))}
    </div>
  )
}
