import { destinations, destinationId } from './destinations'
import type { Meta } from '~/types/meta'


// A country question needs a photo and exactly one known country.
export function isQuizMeta(meta: Meta) {
  const id = destinationId(meta)
  return !!meta.image_url?.trim() && !!id && destinations.has(id)
}
