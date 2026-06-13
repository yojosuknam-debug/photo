import { useState } from 'react'
import { ArrowLeft, ArrowRight, Camera, RotateCcw, HelpCircle } from 'lucide-react'
import Guide from './components/Guide'
import Stepper from './components/Stepper'
import Uploader from './components/Uploader'
import SizePicker from './components/SizePicker'
import CropStage from './components/CropStage'
import BackgroundStudio from './components/BackgroundStudio'
import SheetLayout from './components/SheetLayout'
import { sizePx } from './lib/sizes'
import { getCroppedCanvas } from './lib/crop'

export default function App() {
  const [view, setView] = useState('app') // 'app' | 'guide'
  const [step, setStep] = useState(0)
  const [imageSrc, setImageSrc] = useState(null)

  const [size, setSize] = useState(null)
  const [customW, setCustomW] = useState(35)
  const [customH, setCustomH] = useState(45)

  const [rotation, setRotation] = useState(0)
  const [cropPixels, setCropPixels] = useState(null)
  const [croppedDataUrl, setCroppedDataUrl] = useState(null)

  const [processedDataUrl, setProcessedDataUrl] = useState(null)
  const [bgBusy, setBgBusy] = useState(false)

  const px = size ? sizePx(size, customW, customH) : null

  const reset = () => {
    setStep(0)
    setImageSrc(null)
    setSize(null)
    setRotation(0)
    setCropPixels(null)
    setCroppedDataUrl(null)
    setProcessedDataUrl(null)
    setBgBusy(false)
  }

  const goCropNext = async () => {
    if (!cropPixels || !px) return
    const canvas = await getCroppedCanvas(imageSrc, cropPixels, px.wPx, px.hPx, rotation)
    const url = canvas.toDataURL('image/png')
    setCroppedDataUrl(url)
    setProcessedDataUrl(url)
    setStep(3)
  }

  const canNext = {
    0: !!imageSrc,
    1: !!size,
    2: !!cropPixels,
    3: !!processedDataUrl && !bgBusy,
  }

  if (view === 'guide') return <Guide onBack={() => setView('app')} />

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <header className="border-b border-slate-800/80 px-4 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <div className="flex items-center gap-2">
            <Camera className="text-brand-400" size={22} />
            <span className="font-bold text-slate-100">증명사진 메이커</span>
            <span className="hidden text-xs text-slate-500 sm:inline">· Nexis Lab</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setView('guide')}
              className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-brand-400 hover:text-brand-500"
            >
              <HelpCircle size={14} /> 사용법
            </button>
            {imageSrc && (
              <button
                onClick={reset}
                className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-slate-400 hover:text-slate-200"
              >
                <RotateCcw size={14} /> 처음부터
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4">
        <div className="py-6">
          <Stepper current={step} />
        </div>

        <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 sm:p-6">
          {step === 0 && (
            <Uploader
              onImage={(src) => {
                setImageSrc(src)
                setStep(1)
              }}
            />
          )}

          {step === 1 && (
            <SizePicker
              value={size}
              customW={customW}
              customH={customH}
              onChange={(s) => {
                setSize(s)
                setCropPixels(null)
              }}
              onCustom={(w, h) => {
                setCustomW(w)
                setCustomH(h)
                setCropPixels(null)
              }}
            />
          )}

          {step === 2 && px && (
            <CropStage
              imageSrc={imageSrc}
              aspect={px.aspect}
              rotation={rotation}
              onRotationChange={setRotation}
              onCropComplete={setCropPixels}
            />
          )}

          {step === 3 && croppedDataUrl && (
            <BackgroundStudio
              croppedDataUrl={croppedDataUrl}
              onResult={setProcessedDataUrl}
              onBusy={setBgBusy}
            />
          )}

          {step === 4 && processedDataUrl && px && (
            <SheetLayout photoDataUrl={processedDataUrl} sizeMm={{ w: px.wMm, h: px.hMm }} />
          )}
        </section>

        {/* 내비게이션 */}
        {step > 0 && (
          <div className="mt-5 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              <ArrowLeft size={16} /> 이전
            </button>
            {step < 4 && (
              <button
                disabled={!canNext[step]}
                onClick={() => (step === 2 ? goCropNext() : setStep((s) => s + 1))}
                className="flex items-center gap-1 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                다음 <ArrowRight size={16} />
              </button>
            )}
          </div>
        )}
      </main>

      <footer className="mt-10 px-4 text-center text-xs text-slate-600">
        모든 처리는 브라우저 안에서만 이루어지며 사진은 전송되지 않습니다. · Nexis Lab
      </footer>
    </div>
  )
}
