import { Plus, Minus } from 'lucide-react'
import type { StrengthWeakness } from '@/types/match'

function Column({ title, items, tone }: { title: string; items: StrengthWeakness[]; tone: 'strength' | 'weakness' }) {
  const isStrength = tone === 'strength'
  return (
    <div>
      <p className="mb-3 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink/50">
        {isStrength ? <Plus size={13} className="text-lime-dim" /> : <Minus size={13} className="text-coral" />}
        {title}
      </p>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className={`rounded-sm border-l-2 py-2 pl-3.5 ${isStrength ? 'border-lime' : 'border-coral'}`}>
            <p className="font-body text-sm text-ink/85">{item.statement}</p>
            <p className="mt-1 font-mono text-[12px] leading-snug text-ink/45">{item.evidence}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StrengthsWeaknesses({ strengths, weaknesses }: { strengths: StrengthWeakness[]; weaknesses: StrengthWeakness[] }) {
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <Column title="Strengths" items={strengths} tone="strength" />
      <Column title="Weaknesses" items={weaknesses} tone="weakness" />
    </div>
  )
}
