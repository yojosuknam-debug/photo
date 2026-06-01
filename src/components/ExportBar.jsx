import { Download, FileText, Image as ImageIcon } from 'lucide-react'

export default function ExportBar({ onPng, onPdf, onSingle, disabled }) {
  const base =
    'flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-40'
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <button onClick={onPng} disabled={disabled} className={`${base} bg-brand-500 text-white hover:bg-brand-600`}>
        <Download size={16} /> PNG 저장
      </button>
      <button onClick={onPdf} disabled={disabled} className={`${base} bg-slate-700 text-slate-100 hover:bg-slate-600`}>
        <FileText size={16} /> PDF 저장
      </button>
      <button onClick={onSingle} disabled={disabled} className={`${base} border border-slate-600 text-slate-200 hover:bg-slate-800`}>
        <ImageIcon size={16} /> 한 장만
      </button>
    </div>
  )
}
