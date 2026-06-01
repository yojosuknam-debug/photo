import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { ZoomIn } from 'lucide-react'

// 컨테이너 자체를 규격 비율로 만들어 크롭 영역이 컨테이너를 꽉 채우게 함 → 가이드 정렬 정확.
export default function CropStage({ imageSrc, aspect, onCropComplete }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)

  const handleComplete = useCallback(
    (_area, areaPixels) => onCropComplete(areaPixels),
    [onCropComplete],
  )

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
          aspect={aspect}
          minZoom={1}
          maxZoom={4}
          restrictPosition
          objectFit="cover"
          showGrid={false}
          onCropChange={setCrop}
          onZoomChange={setZoom}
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

      <div className="mx-auto flex max-w-sm items-center gap-3">
        <ZoomIn size={18} className="text-slate-400" />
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
      <p className="text-center text-xs text-slate-500">
        위쪽 선 사이에 머리 끝, 아래 선 근처에 턱이 오도록 맞추면 규격에 잘 맞습니다.
      </p>
    </div>
  )
}
