import type { ReactNode } from 'react'
import { AlertOctagon, ServerCrash, Loader2, Inbox } from 'lucide-react'

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-sm border border-dashed border-ink/20 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink/[0.04] text-ink/50">
        {icon ?? <Inbox size={20} />}
      </div>
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="max-w-sm font-body text-sm text-ink/60">{description}</p>
      {action}
    </div>
  )
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[200px] flex-col items-center justify-center gap-3 py-10 text-center">
      <Loader2 size={28} className="animate-spin text-ink/50" aria-hidden="true" />
      <p className="font-body text-sm text-ink/60">{label}</p>
    </div>
  )
}

export function ErrorState({
  variant = 'api',
  message,
  onRetry,
}: {
  variant?: 'api' | 'service'
  message: string
  onRetry?: () => void
}) {
  const Icon = variant === 'service' ? ServerCrash : AlertOctagon
  const title = variant === 'service' ? 'Service unavailable' : 'Something went wrong'
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 rounded-sm border border-coral/40 bg-coral/[0.05] px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-coral/15 text-coral">
        <Icon size={20} aria-hidden="true" />
      </div>
      <p className="font-display text-lg text-ink">{title}</p>
      <p className="max-w-sm font-body text-sm text-ink/65">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 rounded-sm border border-ink px-4 py-2 font-body text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-paper"
        >
          Try again
        </button>
      )}
    </div>
  )
}
