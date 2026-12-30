import type { Meta } from '~/types/meta'

export const MAX_EXTRA_PHOTOS = 9
export type ExtraPhoto = string | File

export function extraPhotoUrls(meta: Pick<Meta, 'image_url' | 'metadata'>): string[] {
  const values = meta.metadata?.additional_image_urls
  if (!Array.isArray(values)) return []
  return [...new Set(values.filter((value): value is string =>
    typeof value === 'string' && /^https?:\/\//i.test(value) && value !== meta.image_url
  ))].slice(0, MAX_EXTRA_PHOTOS)
}

export function allPhotoUrls(meta: Pick<Meta, 'image_url' | 'metadata'>): string[] {
  return [meta.image_url, ...extraPhotoUrls(meta)].filter(Boolean)
}

export async function uploadExtraPhotos(
  photos: ExtraPhoto[],
  upload: (file: File) => Promise<string>,
): Promise<string[]> {
  if (photos.length > MAX_EXTRA_PHOTOS) throw new Error('You can add up to 10 photos.')
  const result: string[] = []
  for (const photo of photos) {
    if (typeof photo === 'string') result.push(photo)
    else {
      if (!photo.type.startsWith('image/')) throw new Error('Choose an image file.')
      result.push(await upload(photo))
    }
  }
  return [...new Set(result)]
}
