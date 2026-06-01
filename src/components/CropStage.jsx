import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { ZoomIn, RotateCw, RotateCcw, Undo2 } from 'lucide-react'

// 컨테이너 자체를 규격 비율로 만들어 크롭 영역이 컨테이너를 꽉 채우게 함 → 가이드 정렬 정확.
export default function CropStage({ imageSrc, aspect, rotation, onRotationChange, onCropComplete }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  const handleComplete = useCallback(
    (_area, areaPixels) => onCropComplete(areaPixels),
    [onCropComplete],
  )

  const bump = (delta) => onRotationChange(Math.max(-180, Math.min(180, rotation + delta)))

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto w-full max-w-sm overflow-hidden rounded-xl bg-slate-900"
        style={{ aspectRatio: aspect }}
      >
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={aspect}
          minZoom={1}
          maxZoom={4}
          restrictPosition
          objectFit="cover"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onRotationChange={onRotationChange}
          onCropComplete={handleComplete}
        />
        {/* 얼굴 위치 가이드 (권장선) */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 100"
        >
          <line x1="50" y1="0" x2="50" y2="100" stroke="#38bdf8" strokeWidth="0.4" strokeDasharray="2 2" opacity="0.6" />
          <line x1="0" y1="12" x2="100" y2="12" stroke="#38bdf8" strokeWidth="0.4" strokeDasharray="2 2" opacity="0.7" />
          <line x1="0" y1="86" x2="100" y2="86" stroke="#38bdf8" strokeWidth="0.4" strokeDasharray="2 2" opacity="0.7" />
        </svg>
      </div>

      {/* 확대 */}
      <div className="mx-auto flex max-w-sm items-center gap-3">
        <ZoomIn size={18} className="text-slate-400" title="확대" />
        <input
          type="range"
          min={1}
          max={4}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="w-full accent-brand-500"
        />
      </div>

      {/* 회전 */}
      <div className="mx-auto flex max-w-sm items-center gap-3">
        <RotateCw size={18} className="text-slate-400" title="회전" />
        <input
          type="range"
          min={-45}
          max={45}
          step={0.5}
          value={rotation}
          onChange={(e) => onRotationChange(Number(e.target.value))}
          className="w-full accent-brand-500"
        />
        <span className="w-12 shrink-0 text-right text-xs tabular-nums text-slate-400">
          {rotation.toFixed(1)}°
        </span>
      </div>

      <div className="mx-auto flex max-w-sm items-center justify-center gap-2">
        <button
          onClick={() => bump(-90)}
          className="flex items-center gap-1 rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
        >
          <RotateCcw size={14} /> 왼쪽 90°
        </button>
        <button
          onClick={() => bump(90)}
          className="flex items-center gap-1 rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
        >
          <RotateCw size={14} /> 오른쪽 90°
        </button>
        <button
          onClick={() => onRotationChange(0)}
          className="flex items-center gap-1 rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
        >
          <Undo2 size={14} /> 0°
        </button>
      </div>

      <p className="text-center text-xs text-slate-500">
        기울어진 얼굴은 회전으로 수평을 맞추고, 위·아래 선 사이에 머리끝과 턱이 오도록 확대·이동하세요.
      </p>
    </div>
  )
}
