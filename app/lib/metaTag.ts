// One descriptive tag per meta. 'Road' was replaced by specific categories.
export const isAllowedMetaTag = (tag: string) => !!tag.trim() && tag.trim().toLowerCase() !== 'road'
export const normalizeMetaTag = (tag: string) => {
  const value = tag.trim()
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
}
export function primaryMetaTags(raw: string | string[] | null | undefined): string[] {
  let values: unknown[] = []
  if (Array.isArray(raw)) values = raw
  else if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw)
      values = Array.isArray(parsed) ? parsed : raw.split(',')
    } catch { values = raw.split(',') }
  }
  return values.filter((tag): tag is string => typeof tag === 'string' && isAllowedMetaTag(tag)).map(normalizeMetaTag).slice(0, 1)
}
export const hasSingleMetaTag = (tags: string[]) => tags.length === 1 && isAllowedMetaTag(tags[0] || '')
