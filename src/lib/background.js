// 배경 제거(@imgly/background-removal, 브라우저 WASM) 후 단색 배경에 합성.
// 모델은 최초 1회만 네트워크에서 받아 캐시된다.

import { removeBackground } from '@imgly/background-removal'
import { loadImage } from './crop'

export const BG_COLORS = [
  { key: 'none', name: '원본 유지', color: null },
  { key: 'white', name: '흰색', color: '#ffffff' },
  { key: 'blue', name: '하늘색 (여권)', color: '#dfeaf5' },
  { key: 'gray', name: '회색', color: '#e6e6e6' },
]

// dataURL(또는 blob) 인물 사진 → 배경 제거 → 단색 합성된 dataURL 반환.
// onProgress(0~1) 콜백 지원.
export async function applyBackground(sourceDataUrl, hexColor, onProgress) {
  // 원본 유지면 그대로 반환
  if (!hexColor) return sourceDataUrl

  const blob = await removeBackground(sourceDataUrl, {
    progress: (key, current, total) => {
      if (onProgress && total) onProgress(Math.min(1, current / total))
    },
    output: { format: 'image/png' },
  })

  const cutoutUrl = URL.createObjectURL(blob)
  try {
    const cutout = await loadImage(cutoutUrl)
    const canvas = document.createElement('canvas')
    canvas.width = cutout.naturalWidth
    canvas.height = cutout.naturalHeight
    const ctx = canvas.getContext('2d')
    // 단색 배경 채우기 → 그 위에 누끼 인물
    ctx.fillStyle = hexColor
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(cutout, 0, 0)
    return canvas.toDataURL('image/png')
  } finally {
    URL.revokeObjectURL(cutoutUrl)
  }
}
