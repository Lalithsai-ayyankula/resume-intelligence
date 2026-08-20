import { FileText, Loader2 } from 'lucide-react'

interface UploadStatusProps {
  stage: 'uploading' | 'parsing'
  progress: number
  fileName?: string
}

export function UploadStatus({ stage, progress, fileName }: UploadStatusProps) {
  const label = stage === 'uploading' ? 'Uploading' : 'Reading structure'
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[280px] flex-col items-center justify-center gap-5 rounded-sm border border-ink/15 bg-paper px-6 py-12 text-center"
    >
      <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-ink/20 bg-ink/[0.03]">
        <FileText size={24} className="text-ink/70" />
        <Loader2 size={64} className="absolute animate-spin text-lime" strokeWidth={1.5} aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <p className="font-display text-xl text-ink">{label}&hellip;</p>
        {fileName && <p className="font-mono text-xs text-ink/50">{fileName}</p>}
      </div>

      <div className="w-full max-w-xs space-y-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10">
          <div
            className={`h-full rounded-full bg-lime transition-all duration-300 ease-out ${stage === 'uploading' ? 'w-1/3 animate-pulse' : 'w-full'}`}
            style={stage === 'uploading' ? undefined : { width: `${progress}%` }}
          />
        </div>
        <p className="font-mono text-[11px] text-ink/45">
          {stage === 'parsing' ? 'Extracting sections, skills, and dates' : 'Sending file to the parser'}
        </p>
      </div>
    </div>
  )
}
