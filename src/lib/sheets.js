import { mmToPx } from './sizes'

// 인쇄 용지. px 는 300 DPI 기준.
export const SHEETS = [
  { key: '4x6', name: '4×6 인치', detail: '사진관·인화 표준', wMm: 101.6, hMm: 152.4 },
  { key: 'a4', name: 'A4', detail: '가정용 프린터', wMm: 210, hMm: 297 },
]

export function sheetPx(sheet) {
  return { wPx: mmToPx(sheet.wMm), hPx: mmToPx(sheet.hMm) }
}

// 용지에 사진을 격자로 배열. 여백(margin)·사진 간격(gap) 은 mm.
// 용지 방향은 세로/가로 중 더 많이 들어가는 쪽을 자동 선택.
export function computeLayout(sheet, sizeMm, opts = {}) {
  const marginMm = opts.marginMm ?? 5
  const gapMm = opts.gapMm ?? 2

  const arrange = (sheetWmm, sheetHmm) => {
    const usableW = sheetWmm - marginMm * 2
    const usableH = sheetHmm - marginMm * 2
    const cols = Math.floor((usableW + gapMm) / (sizeMm.w + gapMm))
    const rows = Math.floor((usableH + gapMm) / (sizeMm.h + gapMm))
    return { cols: Math.max(0, cols), rows: Math.max(0, rows), count: Math.max(0, cols) * Math.max(0, rows) }
  }

  const portrait = arrange(sheet.wMm, sheet.hMm)
  const landscape = arrange(sheet.hMm, sheet.wMm)
  const useLandscape = landscape.count > portrait.count

  const best = useLandscape ? landscape : portrait
  const pageWmm = useLandscape ? sheet.hMm : sheet.wMm
  const pageHmm = useLandscape ? sheet.wMm : sheet.hMm

  return {
    cols: best.cols,
    rows: best.rows,
    maxCount: best.count,
    landscape: useLandscape,
    pageWmm,
    pageHmm,
    marginMm,
    gapMm,
  }
}
