// 한 장의 인쇄 용지 캔버스에 증명사진을 격자로 배열.
import { mmToPx } from './sizes'
import { loadImage } from './crop'
import { computeLayout } from './sheets'

// photoDataUrl: 크롭+배경 처리된 증명사진(목표 규격 비율).
// sheet: SHEETS 항목, sizeMm: {w,h}, count: 배치할 매수(<= maxCount).
export async function composeSheet(photoDataUrl, sheet, sizeMm, count, opts = {}) {
  const showGuides = opts.showGuides ?? true
  const layout = computeLayout(sheet, sizeMm, opts)

  const pageW = mmToPx(layout.pageWmm)
  const pageH = mmToPx(layout.pageHmm)
  const cellW = mmToPx(sizeMm.w)
  const cellH = mmToPx(sizeMm.h)
  const gap = mmToPx(layout.gapMm)
  const margin = mmToPx(layout.marginMm)

  const canvas = document.createElement('canvas')
  canvas.width = pageW
  canvas.height = pageH
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'

  // 흰 종이 배경
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, pageW, pageH)

  const photo = await loadImage(photoDataUrl)
  const total = Math.min(count ?? layout.maxCount, layout.maxCount)

  let placed = 0
  for (let r = 0; r < layout.rows && placed < total; r++) {
    for (let c = 0; c < layout.cols && placed < total; c++) {
      const x = margin + c * (cellW + gap)
      const y = margin + r * (cellH + gap)
      ctx.drawImage(photo, x, y, cellW, cellH)

      if (showGuides) {
        ctx.save()
        ctx.strokeStyle = '#c8c8c8'
        ctx.lineWidth = 1
        ctx.setLineDash([6, 4])
        ctx.strokeRect(x + 0.5, y + 0.5, cellW, cellH)
        ctx.restore()
      }
      placed++
    }
  }

  return { canvas, layout, placed, pageWmm: layout.pageWmm, pageHmm: layout.pageHmm }
}
