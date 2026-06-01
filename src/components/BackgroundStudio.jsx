import { useEffect, useRef, useState, useCallback } from 'react'
import { Loader2, Eraser, Brush, RotateCcw, Undo2, Redo2 } from 'lucide-react'
import { BG_COLORS, colorOf, removeToCutout, compositeOnColor } from '../lib/background'
import { loadImage } from '../lib/crop'

// 배경 색상 선택 + AI 누끼 + 수동 지우개/복구 브러시 + 결과 미리보기.
// onResult(dataUrl): 다음 단계에서 쓸 최종 이미지. onBusy(bool): 처리 중 표시.
export default function BackgroundStudio({ croppedDataUrl, onResult, onBusy }) {
  const [colorKey, setColorKey] = useState('none')
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [ready, setReady] = useState(false) // 누끼 준비됨
  const [brushMode, setBrushMode] = useState('erase')
  const [brushPct, setBrushPct] = useState(8)
  const [ghostPct, setGhostPct] = useState(16) // 지워진 영역 원본 비침(미리보기 전용)
  const [error, setError] = useState(null)
  const [hist, setHist] = useState({ idx: -1, len: 0 }) // 되돌리기/다시실행 상태

  const viewRef = useRef(null) // 화면 표시 캔버스
  const workRef = useRef(null) // 편집용 누끼(가변)
  const aiRef = useRef(null) // AI 원본 누끼(불변, 초기화용)
  const origRef = useRef(null) // 원본 이미지
  const drawing = useRef(false)
  const lastPt = useRef(null)
  const dims = useRef({ w: 0, h: 0 })
  const histRef = useRef({ stack: [], idx: -1 }) // ImageData 스냅샷 스택
  const HIST_MAX = 20

  const emitResult = useCallback(() => {
    const color = colorOf(colorKey)
    if (!color || !workRef.current) {
      onResult(croppedDataUrl)
    } else {
      onResult(compositeOnColor(workRef.current, color))
    }
  }, [colorKey, croppedDataUrl, onResult])

  // ---- 편집 이력 (undo/redo) ----
  const clearHistory = () => {
    histRef.current = { stack: [], idx: -1 }
    setHist({ idx: -1, len: 0 })
  }

  // 현재 누끼 상태를 스냅샷으로 push (이후 이력은 잘라냄)
  const pushHistory = () => {
    const w = workRef.current
    if (!w) return
    const snap = w.getContext('2d').getImageData(0, 0, w.width, w.height)
    const h = histRef.current
    const stack = h.stack.slice(0, h.idx + 1)
    stack.push(snap)
    if (stack.length > HIST_MAX) stack.shift()
    const idx = stack.length - 1
    histRef.current = { stack, idx }
    setHist({ idx, len: stack.length })
  }

  const restoreCurrent = () => {
    const h = histRef.current
    const snap = h.stack[h.idx]
    const w = workRef.current
    if (!snap || !w) return
    w.getContext('2d').putImageData(snap, 0, 0)
    renderView()
    emitResult()
  }

  const undo = () => {
    const h = histRef.current
    if (h.idx <= 0) return
    h.idx -= 1
    setHist({ idx: h.idx, len: h.stack.length })
    restoreCurrent()
  }

  const redo = () => {
    const h = histRef.current
    if (h.idx >= h.stack.length - 1) return
    h.idx += 1
    setHist({ idx: h.idx, len: h.stack.length })
    restoreCurrent()
  }

  // 화면 렌더: 색상 배경 + (편집 모드면 원본 고스트) + 누끼/원본
  const renderView = useCallback(() => {
    const v = viewRef.current
    if (!v) return
    const { w, h } = dims.current
    v.width = w
    v.height = h
    const ctx = v.getContext('2d')
    ctx.clearRect(0, 0, w, h)

    const color = colorOf(colorKey)
    if (!color) {
      // 원본 유지
      if (origRef.current) ctx.drawImage(origRef.current, 0, 0, w, h)
      return
    }
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w, h)
    if (ready && origRef.current && ghostPct > 0) {
      // 지워진 영역에 원본을 옅게 비춰 복구 위치를 가늠 (편집 보조용, 저장물에는 없음)
      ctx.save()
      ctx.globalAlpha = ghostPct / 100
      ctx.drawImage(origRef.current, 0, 0, w, h)
      ctx.restore()
    }
    if (workRef.current) ctx.drawImage(workRef.current, 0, 0)
  }, [colorKey, ready, ghostPct])

  // 진입/사진 변경 시 초기화
  useEffect(() => {
    let cancelled = false
    setColorKey('none')
    setReady(false)
    setError(null)
    aiRef.current = null
    workRef.current = null
    clearHistory()
    loadImage(croppedDataUrl).then((img) => {
      if (cancelled) return
      origRef.current = img
      dims.current = { w: img.naturalWidth, h: img.naturalHeight }
      renderView()
      onResult(croppedDataUrl)
    })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [croppedDataUrl])

  useEffect(() => {
    onBusy?.(processing)
  }, [processing, onBusy])

  const runRemoval = async () => {
    setProcessing(true)
    setProgress(0)
    setError(null)
    try {
      const cutout = await removeToCutout(croppedDataUrl, setProgress)
      aiRef.current = cutout
      // 편집용 복사본
      const work = document.createElement('canvas')
      work.width = cutout.width
      work.height = cutout.height
      work.getContext('2d').drawImage(cutout, 0, 0)
      workRef.current = work
      dims.current = { w: cutout.width, h: cutout.height }
      clearHistory()
      pushHistory() // 누끼 초기 상태를 이력 0번으로
      setReady(true)
    } catch (e) {
      console.error(e)
      setError('배경 분리에 실패했어요. 원본 유지로 되돌립니다.')
      setColorKey('none')
    } finally {
      setProcessing(false)
    }
  }

  const chooseColor = async (key) => {
    setColorKey(key)
    const color = colorOf(key)
    if (!color) {
      // 원본 유지
      setTimeout(() => {
        renderView()
        onResult(croppedDataUrl)
      }, 0)
      return
    }
    if (!aiRef.current) {
      await runRemoval()
    }
    setTimeout(() => {
      renderView()
      emitResult()
    }, 0)
  }

  // 색상/준비 상태 바뀌면 다시 그림
  useEffect(() => {
    renderView()
  }, [renderView, ready, colorKey])

  // ---- 브러시 ----
  const brushPx = () => Math.max(4, Math.round((dims.current.w * brushPct) / 100))

  const toCanvasPt = (e) => {
    const v = viewRef.current
    const rect = v.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * v.width,
      y: ((e.clientY - rect.top) / rect.height) * v.height,
    }
  }

  const stamp = (x, y) => {
    const work = workRef.current
    if (!work) return
    const ctx = work.getContext('2d')
    const r = brushPx() / 2
    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    if (brushMode === 'erase') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fill()
    } else {
      ctx.clip()
      ctx.globalCompositeOperation = 'source-over'
      ctx.drawImage(origRef.current, 0, 0, work.width, work.height)
    }
    ctx.restore()
  }

  const strokeTo = (pt) => {
    const last = lastPt.current
    if (last) {
      const dist = Math.hypot(pt.x - last.x, pt.y - last.y)
      const step = Math.max(1, brushPx() / 4)
      const n = Math.ceil(dist / step)
      for (let i = 1; i <= n; i++) {
        stamp(last.x + ((pt.x - last.x) * i) / n, last.y + ((pt.y - last.y) * i) / n)
      }
    } else {
      stamp(pt.x, pt.y)
    }
    lastPt.current = pt
    renderView()
  }

  const canBrush = ready && !!colorOf(colorKey) && !processing

  const onPointerDown = (e) => {
    if (!canBrush) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    drawing.current = true
    lastPt.current = null
    strokeTo(toCanvasPt(e))
  }
  const onPointerMove = (e) => {
    if (!drawing.current) return
    strokeTo(toCanvasPt(e))
  }
  const endStroke = () => {
    if (!drawing.current) return
    drawing.current = false
    lastPt.current = null
    pushHistory()
    emitResult()
  }

  const resetMask = () => {
    if (!aiRef.current || !workRef.current) return
    const ctx = workRef.current.getContext('2d')
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, workRef.current.width, workRef.current.height)
    ctx.drawImage(aiRef.current, 0, 0)
    renderView()
    pushHistory()
    emitResult()
  }

  return (
    <div className="space-y-5">
      {/* 미리보기 / 편집 캔버스 */}
      <div className="mx-auto w-52">
        <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-800">
          <canvas
            ref={viewRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endStroke}
            onPointerLeave={endStroke}
            className="block h-auto w-full"
            style={{ touchAction: 'none', cursor: canBrush ? 'crosshair' : 'default' }}
          />
          {processing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-950/70 text-sm text-slate-200">
              <Loader2 className="animate-spin text-brand-400" size={24} />
              <span>배경 분리 중…</span>
              {progress > 0 && <span className="text-xs text-slate-400">{Math.round(progress * 100)}%</span>}
            </div>
          )}
        </div>
      </div>

      {/* 색상 선택 */}
      <div className="grid grid-cols-4 gap-2">
        {BG_COLORS.map((b) => {
          const selected = colorKey === b.key
          return (
            <button
              key={b.key}
              disabled={processing}
              onClick={() => chooseColor(b.key)}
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

      {/* 브러시 도구 (배경 색상 선택 시) */}
      {canBrush && (
        <div className="space-y-3 rounded-xl border border-slate-700 p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-200">세부 보정</span>
            <div className="flex items-center gap-1">
              <button
                onClick={undo}
                disabled={hist.idx <= 0}
                title="되돌리기"
                className="flex items-center gap-1 rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-30"
              >
                <Undo2 size={14} />
              </button>
              <button
                onClick={redo}
                disabled={hist.idx >= hist.len - 1}
                title="다시 실행"
                className="flex items-center gap-1 rounded-lg border border-slate-600 px-2 py-1 text-xs text-slate-200 hover:bg-slate-800 disabled:opacity-30"
              >
                <Redo2 size={14} />
              </button>
              <button
                onClick={resetMask}
                title="AI 결과로 초기화"
                className="ml-1 flex items-center gap-1 text-xs text-slate-400 hover:text-slate-200"
              >
                <RotateCcw size={13} /> 초기화
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setBrushMode('erase')}
              className={[
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-sm transition',
                brushMode === 'erase'
                  ? 'border-brand-400 bg-brand-500/15 text-brand-300'
                  : 'border-slate-600 text-slate-300 hover:bg-slate-800',
              ].join(' ')}
            >
              <Eraser size={15} /> 지우기
            </button>
            <button
              onClick={() => setBrushMode('restore')}
              className={[
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-sm transition',
                brushMode === 'restore'
                  ? 'border-brand-400 bg-brand-500/15 text-brand-300'
                  : 'border-slate-600 text-slate-300 hover:bg-slate-800',
              ].join(' ')}
            >
              <Brush size={15} /> 복구
            </button>
          </div>
          <label className="flex items-center gap-3 text-sm text-slate-300">
            <span className="w-16 shrink-0">붓 크기</span>
            <input
              type="range"
              min={2}
              max={25}
              value={brushPct}
              onChange={(e) => setBrushPct(Number(e.target.value))}
              className="w-full accent-brand-500"
            />
          </label>
          <label className="flex items-center gap-3 text-sm text-slate-300">
            <span className="w-16 shrink-0">배경 비침</span>
            <input
              type="range"
              min={0}
              max={60}
              value={ghostPct}
              onChange={(e) => setGhostPct(Number(e.target.value))}
              className="w-full accent-brand-500"
            />
            <span className="w-10 shrink-0 text-right text-xs tabular-nums text-slate-400">
              {ghostPct}%
            </span>
          </label>
          <p className="text-xs text-slate-500">
            {brushMode === 'erase'
              ? '남은 배경을 칠하면 지워집니다.'
              : '잘못 지워진 부분(머리카락·옷 등)을 칠하면 원본이 되살아납니다.'}{' '}
            ‘배경 비침’은 편집을 돕기 위한 미리보기 표시일 뿐, 저장되는 사진의 배경은 완전한 단색입니다.
          </p>
        </div>
      )}

      {error && <p className="text-center text-xs text-amber-400">{error}</p>}
      {!error && (
        <p className="text-center text-xs text-slate-500">
          단색 배경은 인물을 자동 분리해 합성합니다. 최초 1회 모델을 내려받아 잠시 걸릴 수 있어요.
        </p>
      )}
    </div>
  )
}
