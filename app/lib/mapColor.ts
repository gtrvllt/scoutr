export const DEFAULT_MAP_COLOR = '#04bcaf'

export function normalizeMapColor(value: unknown): string {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
    ? value.toLowerCase()
    : DEFAULT_MAP_COLOR
}

/** Mix the selected color with white to preserve the hover contrast. */
export function hoverMapColor(value: unknown): string {
  const color = normalizeMapColor(value)
  if (color === DEFAULT_MAP_COLOR) return '#58d4c9'
  return '#' + [1, 3, 5].map(offset => {
    const channel = parseInt(color.slice(offset, offset + 2), 16)
    return Math.round(channel + (255 - channel) * .33).toString(16).padStart(2, '0')
  }).join('')
}
