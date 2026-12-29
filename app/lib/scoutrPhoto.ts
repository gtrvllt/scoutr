// Only call for Scoutr Approved photos. Keep the source dimensions.
export async function encodeScoutrPhoto(source: File): Promise<File> {
  const image = await createImageBitmap(source)
  try {
    const canvas = document.createElement('canvas')
    canvas.width = image.width
    canvas.height = image.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Cannot prepare this photo.')
    context.drawImage(image, 0, 0)
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.95))
    if (blob?.type !== 'image/webp') {
      throw new Error('This browser cannot encode WebP. Try Chrome or Firefox.')
    }
    return new File([blob], 'photo.webp', { type: blob.type })
  } finally {
    image.close()
  }
}
