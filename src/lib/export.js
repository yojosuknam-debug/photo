import { jsPDF } from 'jspdf'

export function downloadCanvasPng(canvas, filename = 'id-photo-sheet.png') {
  canvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}

export function downloadDataUrl(dataUrl, filename = 'id-photo.png') {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}

// 캔버스를 실제 mm 크기의 PDF 한 장으로 저장 (300 DPI 환산이 인쇄에 정확히 반영됨).
export function downloadCanvasPdf(canvas, pageWmm, pageHmm, filename = 'id-photo-sheet.pdf') {
  const orientation = pageWmm >= pageHmm ? 'landscape' : 'portrait'
  const pdf = new jsPDF({ orientation, unit: 'mm', format: [pageWmm, pageHmm] })
  const img = canvas.toDataURL('image/jpeg', 0.95)
  pdf.addImage(img, 'JPEG', 0, 0, pageWmm, pageHmm)
  pdf.save(filename)
}
