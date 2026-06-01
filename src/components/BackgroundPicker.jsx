import { Loader2 } from 'lucide-react'
import { BG_COLORS } from '../lib/background'

export default function BackgroundPicker({ value, onChange, preview, processing, progress }) {
  return (
    <div className="space-y-5">
      <div className="mx-auto w-40">
        <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
          {preview ? (
            <img src={preview} alt="미리보기" className="h-auto w-full" />
          ) : (
            <div className="flex aspect-[3/4] items-center justify-center text-slate-600">미리보기</div>
          )}
          {processing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/70 text-sm text-slate-200">
              <Loader2 className="animate-spin text-brand-400" size={24} />
              <span>배경 처리 중…</span>
              {progress > 0 && <span className="text-xs text-slate-400">{Math.round(progress * 100)}%</span>}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {BG_COLORS.map((b) => {
          const selected = value === b.key
          return (
            <button
              key={b.key}
              disabled={processing}
              onClick={() => onChange(b.key)}
              className={[
                'flex flex-col items-center gap-2 rounded-xl border p-3 transition disabled:opacity-50',
                selected ? 'border-brand-400 bg-brand-500/10' : 'border-slate-700 hover:border-slate-500',
              ].join(' ')}
            >
              <span
                className="h-8 w-8 rounded-full border border-slate-600"
                style={{
                  background: b.color || 'repeating-conic-gradient(#475569 0% 25%, #334155 0% 50%) 50% / 12px 12px',
                }}
              />
              <span className="text-xs text-slate-300">{b.name}</span>
            </button>
          )
        })}
      </div>
      <p className="text-center text-xs text-slate-500">
        단색 배경은 인물을 자동 분리해 합성합니다. 최초 1회 모델을 내려받아 잠시 걸릴 수 있어요.
      </p>
    </div>
  )
}
