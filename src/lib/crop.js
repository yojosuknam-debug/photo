// react-easy-crop 의 croppedAreaPixels 를 받아 원본에서 잘라
// 목표 규격 픽셀(targetW × targetH)로 리샘플한 캔버스를 반환.

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

export async function getCroppedCanvas(imageSrc, cropPixels, targetW, targetH) {
  const img = await loadImage(imageSrc)
  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingQuality = 'high'

  ctx.drawImage(
    img,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    targetW,
    targetH,
  )
  return canvas
}

export function canvasToDataURL(canvas, type = 'image/png', quality = 0.95) {
  return canvas.toDataURL(type, quality)
}
