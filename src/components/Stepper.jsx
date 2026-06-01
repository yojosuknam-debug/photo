import { Check } from 'lucide-react'

const STEPS = ['업로드', '규격', '크롭', '배경', '인쇄']

export default function Stepper({ current }) {
  return (
    <ol className="flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        return (
          <li key={label} className="flex items-center gap-1 sm:gap-2">
            <span
              className={[
                'flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition',
                done
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : active
                    ? 'border-brand-400 text-brand-400'
                    : 'border-slate-700 text-slate-500',
              ].join(' ')}
            >
              {done ? <Check size={14} /> : i + 1}
            </span>
            <span className={active ? 'text-slate-100' : 'text-slate-500'}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-0.5 text-slate-700">·</span>}
          </li>
        )
      })}
    </ol>
  )
}
