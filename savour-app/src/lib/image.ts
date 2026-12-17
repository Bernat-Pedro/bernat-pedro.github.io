/**
 * Shrinks a photo in the browser before upload: phone photos are often 4–12 MB,
 * but ~1600px on the long edge is plenty for recognising ingredients.
 */
export async function prepareImage(
  file: File,
  maxEdge = 1568,
  quality = 0.85,
): Promise<{ base64: string; mediaType: 'image/jpeg'; previewUrl: string }> {
  const bitmap = await loadImage(file)
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error("Your browser couldn't process that photo.")
  ctx.drawImage(bitmap, 0, 0, width, height)
  if ('close' in bitmap) bitmap.close()

  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  return { base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mediaType: 'image/jpeg', previewUrl: dataUrl }
}

async function loadImage(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ('createImageBitmap' in window) {
    try {
      // Respects the phone's rotation so sideways photos come out upright.
      return await createImageBitmap(file, { imageOrientation: 'from-image' })
    } catch {
      /* fall through to <img> decoding */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    return img
  } catch {
    throw new Error("We couldn't open that photo. Try a JPG or PNG.")
  } finally {
    URL.revokeObjectURL(url)
  }
}
