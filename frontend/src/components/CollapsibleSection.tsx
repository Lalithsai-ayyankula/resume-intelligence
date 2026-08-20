import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface CollapsibleSectionProps {
  title: string
  count?: number
  defaultOpen?: boolean
  children: ReactNode
}

export function CollapsibleSection({ title, count, defaultOpen = true, children }: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  return (
    <section className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-3 py-4 text-left"
        >
          <span className="flex items-baseline gap-2">
            <span className="font-display text-lg text-ink">{title}</span>
            {typeof count === 'number' && (
              <span className="font-mono text-xs text-ink/40">{String(count).padStart(2, '0')}</span>
            )}
          </span>
          <ChevronDown
            size={18}
            className={`shrink-0 text-ink/50 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      <div id={panelId} hidden={!open} className="animate-fade-up pb-5">
        {children}
      </div>
    </section>
  )
}
