import { useCallback, useRef, useState } from 'react'
import type { DragEvent } from 'react'
import { UploadCloud, FileText } from 'lucide-react'

interface FileDropzoneProps {
  onFileSelected: (file: File) => void
  disabled?: boolean
}

export function FileDropzone({ onFileSelected, disabled }: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragging(false)
      if (disabled) return
      const file = e.dataTransfer.files?.[0]
      if (file) onFileSelected(file)
    },
    [disabled, onFileSelected],
  )

  return (
    <div
      role="button"
      tabIndex={0}
      aria-disabled={disabled}
      aria-label="Upload resume, PDF or DOCX, drag and drop or press to browse files"
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
          e.preventDefault()
          inputRef.current?.click()
        }
      }}
      onDragOver={(e) => {
        e.preventDefault()
        if (!disabled) setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`group relative flex min-h-[280px] cursor-pointer flex-col items-center justify-center gap-4 rounded-sm border-2 border-dashed px-6 py-12 text-center transition-colors duration-200 ${
        isDragging ? 'border-lime bg-lime/10' : 'border-ink/25 bg-paper hover:border-ink/45'
      } ${disabled ? 'pointer-events-none opacity-50' : ''}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFileSelected(file)
          e.target.value = ''
        }}
        aria-hidden="true"
        tabIndex={-1}
      />

      <div
        className={`flex h-16 w-16 items-center justify-center rounded-full border transition-transform duration-200 ${
          isDragging ? 'scale-110 border-lime bg-lime/20' : 'border-ink/20 bg-ink/[0.03] group-hover:scale-105'
        }`}
      >
        {isDragging ? <FileText size={26} className="text-ink" /> : <UploadCloud size={26} className="text-ink/70" />}
      </div>

      <div className="space-y-1.5">
        <p className="font-display text-xl text-ink">
          {isDragging ? 'Drop it in the proof' : 'Drag in your résumé'}
        </p>
        <p className="max-w-xs font-body text-sm text-ink/60">
          PDF or DOCX, up to 10&nbsp;MB. We'll parse it into a structured overview before you touch a job description.
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation()
          inputRef.current?.click()
        }}
        className="mt-1 rounded-sm border border-ink bg-ink px-5 py-2.5 font-body text-sm font-medium text-paper transition-colors hover:bg-ink/85 disabled:cursor-not-allowed"
      >
        Browse files
      </button>

      <p className="font-mono text-[11px] uppercase tracking-wider text-ink/40">.pdf &nbsp;·&nbsp; .docx</p>
    </div>
  )
}
