import { countries } from '~/data/countries'
import type { Meta } from '~/types/meta'

const codes = new Set(countries.map(country => country.code))

// A country question needs a photo and exactly one known country.
export function isQuizMeta(meta: Meta) {
  return !!meta.image_url?.trim() && !!meta.country_code && codes.has(meta.country_code)
}
