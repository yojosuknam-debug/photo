// 배경 처리(@imgly/background-removal, 브라우저 WASM).
// removeToCutout: 인물만 남긴 투명 PNG(누끼) 1회 생성 — 비싸므로 한 번만.
// compositeOnColor: 누끼 캔버스를 단색 배경에 합성 — 색 변경/브러시 편집 때마다 싸게 반복.

import { removeBackground } from '@imgly/background-removal'
import { loadImage } from './crop'

export const BG_COLORS = [
  { key: 'none', name: '원본 유지', color: null },
  { key: 'white', name: '흰색 (여권)', color: '#ffffff' },
  { key: 'blue', name: '하늘색', color: '#a9cce3' },
  { key: 'gray', name: '회색', color: '#e6e6e6' },
]

export const colorOf = (key) => BG_COLORS.find((b) => b.key === key)?.color ?? null

// 인물 사진 dataURL → 배경 제거된 투명 PNG dataURL. onProgress(0~1).
export async function removeToCutout(sourceDataUrl, onProgress) {
  const blob = await removeBackground(sourceDataUrl, {
    progress: (key, current, total) => {
      if (onProgress && total) onProgress(Math.min(1, current / total))
    },
    output: { format: 'image/png' },
  })
  const url = URL.createObjectURL(blob)
  try {
    const img = await loadImage(url)
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    canvas.getContext('2d').drawImage(img, 0, 0)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

// 누끼 캔버스를 단색 배경 위에 올린 dataURL 반환. hexColor 가 없으면 누끼 그대로(투명).
export function compositeOnColor(cutoutCanvas, hexColor) {
  const canvas = document.createElement('canvas')
  canvas.width = cutoutCanvas.width
  canvas.height = cutoutCanvas.height
  const ctx = canvas.getContext('2d')
  if (hexColor) {
    ctx.fillStyle = hexColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.drawImage(cutoutCanvas, 0, 0)
  return canvas.toDataURL('image/png')
}
