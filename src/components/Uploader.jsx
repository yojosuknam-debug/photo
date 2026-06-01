import { useRef, useState } from 'react'
import { ImageUp } from 'lucide-react'

export default function Uploader({ onImage }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => onImage(reader.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className="space-y-4">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          handleFile(e.dataTransfer.files?.[0])
        }}
        className={[
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-12 text-center transition',
          dragOver
            ? 'border-brand-400 bg-brand-500/10'
            : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/40',
        ].join(' ')}
      >
        <ImageUp className="text-brand-400" size={40} />
        <div className="text-slate-200">사진을 끌어다 놓거나 클릭해 선택</div>
        <div className="text-xs text-slate-500">JPG · PNG · HEIC 등 · 정면 인물 사진 권장</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      <p className="text-center text-xs text-slate-500">
        사진은 기기 안에서만 처리되며 어디에도 업로드되지 않습니다.
      </p>
    </div>
  )
}
