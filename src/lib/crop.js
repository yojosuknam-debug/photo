// react-easy-crop 의 croppedAreaPixels(+rotation) 를 받아 원본에서 잘라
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

const toRad = (deg) => (deg * Math.PI) / 180

// 회전 후 이미지를 감싸는 바운딩 박스 크기
function rotatedSize(width, height, rotation) {
  const rad = toRad(rotation)
  return {
    width: Math.abs(Math.cos(rad) * width) + Math.abs(Math.sin(rad) * height),
    height: Math.abs(Math.sin(rad) * width) + Math.abs(Math.cos(rad) * height),
  }
}

export async function getCroppedCanvas(imageSrc, cropPixels, targetW, targetH, rotation = 0) {
  const img = await loadImage(imageSrc)

  // 1) 회전된 이미지를 바운딩 박스 캔버스에 그림 (croppedAreaPixels 는 이 좌표계 기준)
  const { width: bW, height: bH } = rotatedSize(img.naturalWidth, img.naturalHeight, rotation)
  const bbox = document.createElement('canvas')
  bbox.width = Math.round(bW)
  bbox.height = Math.round(bH)
  const bctx = bbox.getContext('2d')
  bctx.imageSmoothingQuality = 'high'
  bctx.translate(bW / 2, bH / 2)
  bctx.rotate(toRad(rotation))
  bctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)

  // 2) 크롭 영역을 목표 규격으로 리샘플
  const out = document.createElement('canvas')
  out.width = targetW
  out.height = targetH
  const octx = out.getContext('2d')
  octx.imageSmoothingQuality = 'high'
  octx.drawImage(
    bbox,
    cropPixels.x,
    cropPixels.y,
    cropPixels.width,
    cropPixels.height,
    0,
    0,
    targetW,
    targetH,
  )
  return out
}

export function canvasToDataURL(canvas, type = 'image/png', quality = 0.95) {
  return canvas.toDataURL(type, quality)
}
