import { useEffect, useState } from 'react'

interface ScoreRingProps {
  score: number
  size?: number
  label?: string
}

function bandColor(score: number) {
  if (score >= 75) return { stroke: '#C6F135', text: 'text-ink' }
  if (score >= 50) return { stroke: '#FF9A5A', text: 'text-ink' }
  return { stroke: '#FF5A3C', text: 'text-ink' }
}

function bandLabel(score: number) {
  if (score >= 75) return 'Strong match'
  if (score >= 50) return 'Partial match'
  return 'Weak match'
}

export function ScoreRing({ score, size = 176, label = 'Overall match' }: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const radius = size / 2 - 14
  const circumference = 2 * Math.PI * radius
  const { stroke } = bandColor(score)

  useEffect(() => {
    const frame = requestAnimationFrame(() => setAnimatedScore(score))
    return () => cancelAnimationFrame(frame)
  }, [score])

  const offset = circumference - (animatedScore / 100) * circumference
  const ticks = Array.from({ length: 24 })

  return (
    <div className="flex flex-col items-center gap-3" role="img" aria-label={`${label}: ${score} out of 100, ${bandLabel(score)}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          {ticks.map((_, i) => {
            const angle = (i / ticks.length) * 2 * Math.PI
            const inner = radius + 6
            const outer = radius + 11
            const cx = size / 2
            const cy = size / 2
            return (
              <line
                key={i}
                x1={cx + inner * Math.cos(angle)}
                y1={cy + inner * Math.sin(angle)}
                x2={cx + outer * Math.cos(angle)}
                y2={cy + outer * Math.sin(angle)}
                stroke="rgba(23,22,27,0.15)"
                strokeWidth={1.5}
              />
            )
          })}
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(23,22,27,0.1)" strokeWidth={10} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.1s cubic-bezier(0.16,1,0.3,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-5xl leading-none text-ink">{Math.round(animatedScore)}</span>
          <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink/40">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-body text-sm font-medium text-ink">{label}</p>
        <p className="font-mono text-[11px] uppercase tracking-wide text-ink/45">{bandLabel(score)}</p>
      </div>
    </div>
  )
}
