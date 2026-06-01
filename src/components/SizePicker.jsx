import { SIZES, sizePx } from '../lib/sizes'

export default function SizePicker({ value, customW, customH, onChange, onCustom }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {SIZES.map((s) => {
          const selected = value?.key === s.key
          const px = sizePx(s, customW, customH)
          return (
            <button
              key={s.key}
              onClick={() => onChange(s)}
              className={[
                'flex items-center gap-3 rounded-xl border p-4 text-left transition',
                selected
                  ? 'border-brand-400 bg-brand-500/10'
                  : 'border-slate-700 hover:border-slate-500',
              ].join(' ')}
            >
              {/* 규격 비율 미리보기 */}
              <div className="flex h-16 w-16 items-center justify-center">
                <div
                  className={selected ? 'bg-brand-400/30 ring-1 ring-brand-400' : 'bg-slate-700'}
                  style={{
                    width: `${(px.wMm / px.hMm) * 56}px`,
                    height: '56px',
                    borderRadius: 4,
                  }}
                />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-slate-100">{s.name}</div>
                <div className="truncate text-xs text-slate-400">{s.detail}</div>
                <div className="mt-1 text-xs text-brand-400">
                  {s.custom
                    ? `${px.wMm}×${px.hMm}mm`
                    : `${s.w}×${s.h}mm · ${px.wPx}×${px.hPx}px`}
                </div>
              </div>
            </button>
          )
        })}
      </div>

      {value?.custom && (
        <div className="flex items-end gap-3 rounded-xl border border-slate-700 p-4">
          <label className="text-sm text-slate-300">
            가로(mm)
            <input
              type="number"
              min="10"
              max="200"
              value={customW}
              onChange={(e) => onCustom(e.target.value, customH)}
              className="mt-1 block w-24 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
            />
          </label>
          <span className="pb-2 text-slate-500">×</span>
          <label className="text-sm text-slate-300">
            세로(mm)
            <input
              type="number"
              min="10"
              max="200"
              value={customH}
              onChange={(e) => onCustom(customW, e.target.value)}
              className="mt-1 block w-24 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-slate-100"
            />
          </label>
        </div>
      )}
    </div>
  )
}
