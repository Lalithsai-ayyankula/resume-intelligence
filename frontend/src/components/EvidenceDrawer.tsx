import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

interface EvidenceDrawerProps {
  open: boolean
  title: string
  subtitle?: string
  evidence: string[]
  onClose: () => void
}

export function EvidenceDrawer({ open, title, subtitle, evidence, onClose }: EvidenceDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open) closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    if (open) document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidence-drawer-title"
        className="relative z-10 max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-sm border-t border-ink/15 bg-paper p-6 shadow-2xl scrollbar-thin animate-fade-up sm:rounded-sm sm:border"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <p id="evidence-drawer-title" className="font-display text-xl text-ink">
              {title}
            </p>
            {subtitle && <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wide text-ink/45">{subtitle}</p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close evidence panel"
            className="shrink-0 rounded-sm border border-ink/15 p-1.5 text-ink/60 hover:border-ink hover:text-ink"
          >
            <X size={16} />
          </button>
        </div>

        <ul className="space-y-3">
          {evidence.map((item, i) => (
            <li key={i} className="rounded-sm border-l-2 border-lime bg-ink/[0.03] py-2 pl-3.5 pr-3 font-mono text-[13px] leading-relaxed text-ink/80">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
