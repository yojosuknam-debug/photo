import { useEffect, useMemo, useRef, useState } from 'react'
import { SHEETS } from '../lib/sheets'
import { computeLayout } from '../lib/sheets'
import { composeSheet } from '../lib/compose'
import { downloadCanvasPng, downloadCanvasPdf, downloadDataUrl } from '../lib/export'
import ExportBar from './ExportBar'

export default function SheetLayout({ photoDataUrl, sizeMm }) {
  const [sheetIdx, setSheetIdx] = useState(0)
  const [showGuides, setShowGuides] = useState(true)
  const [count, setCount] = useState(null) // null = 최대
  const [previewUrl, setPreviewUrl] = useState(null)
  const canvasRef = useRef(null)
  const metaRef = useRef({ pageWmm: 0, pageHmm: 0 })

  const sheet = SHEETS[sheetIdx]
  const layout = useMemo(() => computeLayout(sheet, sizeMm), [sheet, sizeMm])
  const effectiveCount = count == null ? layout.maxCount : Math.min(count, layout.maxCount)

  useEffect(() => {
    let cancelled = false
    composeSheet(photoDataUrl, sheet, sizeMm, effectiveCount, { showGuides }).then((res) => {
      if (cancelled) return
      canvasRef.current = res.canvas
      metaRef.current = { pageWmm: res.pageWmm, pageHmm: res.pageHmm }
      setPreviewUrl(res.canvas.toDataURL('image/png'))
    })
    return () => {
      cancelled = true
    }
  }, [photoDataUrl, sheet, sizeMm, effectiveCount, showGuides])

  return (
    <div className="space-y-5">
      {/* 용지 선택 */}
      <div className="grid grid-cols-2 gap-3">
        {SHEETS.map((s, i) => {
          const selected = i === sheetIdx
          return (
            <button
              key={s.key}
              onClick={() => {
                setSheetIdx(i)
                setCount(null)
              }}
              className={[
                'rounded-xl border p-3 text-left transition',
                selected ? 'border-brand-400 bg-brand-500/10' : 'border-slate-700 hover:border-slate-500',
              ].join(' ')}
            >
              <div className="font-semibold text-slate-100">{s.name}</div>
              <div className="text-xs text-slate-400">{s.detail}</div>
            </button>
          )
        })}
      </div>

      {/* 미리보기 */}
      <div className="mx-auto max-w-xs">
        <div className="overflow-hidden rounded-lg border border-slate-700 bg-white">
          {previewUrl && <img src={previewUrl} alt="인쇄 미리보기" className="h-auto w-full" />}
        </div>
        <p className="mt-2 text-center text-xs text-slate-400">
          {sheet.name} · {layout.cols}×{layout.rows} 배열 · 최대 {layout.maxCount}매
        </p>
      </div>

      {/* 매수 + 가이드 */}
      <div className="space-y-3">
        <label className="flex items-center justify-between text-sm text-slate-300">
          <span>매수: {effectiveCount}매</span>
          <input
            type="range"
            min={1}
            max={layout.maxCount}
            value={effectiveCount}
            onChange={(e) => setCount(Number(e.target.value))}
            className="ml-4 w-2/3 accent-brand-500"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={showGuides}
            onChange={(e) => setShowGuides(e.target.checked)}
            className="accent-brand-500"
          />
          자르기 안내선 표시
        </label>
      </div>

      <ExportBar
        disabled={!previewUrl}
        onPng={() => canvasRef.current && downloadCanvasPng(canvasRef.current, 'idphoto-sheet.png')}
        onPdf={() =>
          canvasRef.current &&
          downloadCanvasPdf(canvasRef.current, metaRef.current.pageWmm, metaRef.current.pageHmm, 'idphoto-sheet.pdf')
        }
        onSingle={() => downloadDataUrl(photoDataUrl, 'idphoto.png')}
      />
    </div>
  )
}
