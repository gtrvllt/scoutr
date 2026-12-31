/** Geographic metadata for a Scoutr clue. Coordinates follow GeoJSON [longitude, latitude]. */
export type GeoPosition = [number, number]
export type MetaArea = { type: 'Polygon'; coordinates: [GeoPosition[]] }
export type MetaPoint = { type: 'Point'; coordinates: GeoPosition; radiusKm?: number }
export type MetaLocation = { countryCode: string; area?: MetaArea; point?: MetaPoint; lines?: GeoPosition[][] }
export type CountryPolygon = GeoPosition[][]
export type CountryPlace = { name: string; coordinates: GeoPosition; rank: number; capital: boolean }
export type CountryMapData = { polygons: CountryPolygon[]; places: CountryPlace[] }
export type MapProjection = { centerLongitude: number; longitudeScale: number }
export type MapBounds = { x: number; y: number; width: number; height: number }

export const MAX_LINES = 12
export const MAX_LINE_POINTS = 128
export const MAX_RADIUS_KM = 250

// Sample the circle on the globe before applying the country's map projection.
export function radiusRing(point?: MetaPoint): GeoPosition[] {
  if (!point?.radiusKm) return []
  const rad = Math.PI / 180
  const [lon, lat] = point.coordinates
  const phi = lat * rad
  const distance = point.radiusKm / 6371
  return Array.from({ length: 96 }, (_, i) => {
    const bearing = i * Math.PI / 48
    const latitude = Math.asin(Math.sin(phi) * Math.cos(distance)
      + Math.cos(phi) * Math.sin(distance) * Math.cos(bearing))
    const offset = Math.atan2(Math.sin(bearing) * Math.sin(distance) * Math.cos(phi),
      Math.cos(distance) - Math.sin(phi) * Math.sin(latitude))
    return [normalizeLongitude(lon + offset / rad), latitude / rad] as GeoPosition
  })
}

const MAX_VERTICES = 64
export const MAX_AREA_VERTICES = MAX_VERTICES

export function locationCountryCode(value: unknown): string | null {
  return typeof value === 'string' && /^[A-Z]{2}(?:-[A-Z0-9]{1,3})?$/.test(value.trim().toUpperCase()) ? value.trim().toUpperCase() : null
}

export function normalizeLongitude(value: number): number {
  return ((value + 180) % 360 + 360) % 360 - 180
}

export function isGeoPosition(value: unknown): value is GeoPosition {
  return Array.isArray(value) && value.length === 2
    && typeof value[0] === 'number' && Number.isFinite(value[0]) && Math.abs(value[0]) <= 180
    && typeof value[1] === 'number' && Number.isFinite(value[1]) && Math.abs(value[1]) <= 90
}

export function roundPosition([lng, lat]: GeoPosition): GeoPosition {
  return [Math.round(normalizeLongitude(lng) * 1e6) / 1e6, Math.round(lat * 1e6) / 1e6]
}

function samePosition(a: GeoPosition, b: GeoPosition) {
  return a[0] === b[0] && a[1] === b[1]
}

function unwrapRing(ring: GeoPosition[]): GeoPosition[] {
  const result: GeoPosition[] = []
  for (const [lng, lat] of ring) {
    const previous = result.at(-1)?.[0] ?? lng
    result.push([previous + normalizeLongitude(lng - previous), lat])
  }
  return result
}

function ringArea(ring: GeoPosition[]): number {
  const points = unwrapRing(ring)
  let area = 0
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!, b = points[i + 1]!
    area += a[0] * b[1] - b[0] * a[1]
  }
  return Math.abs(area / 2)
}

function onSegment(p: GeoPosition, a: GeoPosition, b: GeoPosition) {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared < 1e-20) return Math.hypot(p[0] - a[0], p[1] - a[1]) < 1e-9
  const cross = (p[0] - a[0]) * dy - (p[1] - a[1]) * dx
  if (Math.abs(cross) > 1e-9 * Math.sqrt(lengthSquared)) return false
  const dot = (p[0] - a[0]) * dx + (p[1] - a[1]) * dy
  return dot >= -1e-12 && dot <= lengthSquared + 1e-12
}

function segmentCrosses(a: GeoPosition, b: GeoPosition, c: GeoPosition, d: GeoPosition) {
  const cross = (p: GeoPosition, q: GeoPosition, r: GeoPosition) =>
    (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
  const o1 = cross(a, b, c), o2 = cross(a, b, d), o3 = cross(c, d, a), o4 = cross(c, d, b)
  return (o1 * o2 < 0 && o3 * o4 < 0) || onSegment(c, a, b) || onSegment(d, a, b)
    || onSegment(a, c, d) || onSegment(b, c, d)
}

function validAreaRing(ring: GeoPosition[]) {
  if (ring.length < 4 || ring.length > MAX_VERTICES + 1 || !samePosition(ring[0]!, ring.at(-1)!)) return false
  if (new Set(ring.slice(0, -1).map(p => p.join(','))).size !== ring.length - 1 || ringArea(ring) < 1e-12) return false
  const points = unwrapRing(ring)
  const n = points.length - 1
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue
      if (segmentCrosses(points[i]!, points[i + 1]!, points[j]!, points[j + 1]!)) return false
    }
  }
  return true
}

export function makeMetaArea(vertices: GeoPosition[]): MetaArea | null {
  if (vertices.length < 3 || vertices.length > MAX_VERTICES || !vertices.every(isGeoPosition)) return null
  const rounded = vertices.map(roundPosition)
  const ring = [...rounded, [...rounded[0]!] as GeoPosition]
  return validAreaRing(ring) ? { type: 'Polygon', coordinates: [ring] } : null
}

/** Read untrusted JSON without accepting malformed, cross-country or oversized geometry. */
export function parseMetaLocation(value: unknown, expectedCountryCode?: string | null): MetaLocation | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const raw = value as Record<string, unknown>
  const countryCode = locationCountryCode(raw.countryCode)
  if (!countryCode || (expectedCountryCode && locationCountryCode(expectedCountryCode) !== countryCode)) return null
  const parsed: MetaLocation = { countryCode }
  if (raw.area !== undefined) {
    const area = raw.area as Record<string, unknown> | null
    if (!area || area.type !== 'Polygon' || !Array.isArray(area.coordinates) || area.coordinates.length !== 1) return null
    const ring = area.coordinates[0]
    if (!Array.isArray(ring) || !ring.every(isGeoPosition) || !validAreaRing(ring)) return null
    parsed.area = { type: 'Polygon', coordinates: [ring.map(p => [p[0], p[1]])] }
  }
  if (raw.point !== undefined) {
    const point = raw.point as Record<string, unknown> | null
    if (!point || point.type !== 'Point' || !isGeoPosition(point.coordinates)) return null
    parsed.point = { type: 'Point', coordinates: [...point.coordinates] }
    const radius = point.radiusKm
    if (radius !== undefined) {
      if (typeof radius !== 'number' || !Number.isInteger(radius) || radius < 0 || radius > MAX_RADIUS_KM) return null
      if (radius) parsed.point.radiusKm = radius
    }
  }
  if (raw.lines !== undefined) {
    if (!Array.isArray(raw.lines) || !raw.lines.length || raw.lines.length > MAX_LINES) return null
    parsed.lines = []
    for (const line of raw.lines) {
      if (!Array.isArray(line) || line.length < 2 || line.length > MAX_LINE_POINTS || !line.every(isGeoPosition)) return null
      parsed.lines.push(line.map(([x, y]) => [x, y]))
    }
  }
  return parsed.area || parsed.point || parsed.lines ? parsed : null
}

function pointInRing(position: GeoPosition, ring: GeoPosition[]): boolean {
  if (ring.length < 4) return false
  const points = unwrapRing(ring)
  const longitude = points.reduce((sum, p) => sum + p[0], 0) / points.length
  const p: GeoPosition = [longitude + normalizeLongitude(position[0] - longitude), position[1]]
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i]!, b = points[j]!
    if (onSegment(p, a, b)) return true
    if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) {
      inside = !inside
    }
  }
  return inside
}

/** Natural Earth 1:50m is an approximate educational outline. Allow up to 3 km
 * from the simplified boundary, so genuine coastal locations such as Lisbon
 * are not rejected. This is not a geopolitical or survey-grade check. */
export function pointInCountry(position: GeoPosition, country: CountryMapData): boolean {
  if (!isGeoPosition(position)) return false
  if (country.polygons.some(poly => !!poly[0] && pointInRing(position, poly[0]) && !poly.slice(1).some(hole => pointInRing(position, hole)))) return true
  const longitudeScale = Math.cos(position[1] * Math.PI / 180) * 111.2
  for (const polygon of country.polygons) {
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1]!, b = ring[i]!
        const ax = normalizeLongitude(a[0] - position[0]) * longitudeScale
        const ay = (a[1] - position[1]) * 111.2
        const dx = normalizeLongitude(b[0] - a[0]) * longitudeScale
        const dy = (b[1] - a[1]) * 111.2
        const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1)))
        if (Math.hypot(ax + t * dx, ay + t * dy) <= 3) return true
      }
    }
  }
  return false
}

/** Check actual known country boundaries, not only the syntactic metadata contract. */
export function locationInCountry(location: MetaLocation, country: CountryMapData): boolean {
  return (!location.point || pointInCountry(location.point.coordinates, country))
    && (!location.lines || location.lines.every(line => line.every(position => pointInCountry(position, country))))
    && (!location.area || location.area.coordinates[0].slice(0, -1).every(position => pointInCountry(position, country)))
}

let mapDataPromise: Promise<Record<string, CountryMapData>> | undefined
export async function loadMetaCountryData(countryCode: string): Promise<CountryMapData | undefined> {
  const code = locationCountryCode(countryCode)
  if (!code) return undefined
  if (!mapDataPromise) {
    mapDataPromise = fetch('/data/meta-location-countries.json').then(response => {
      if (!response.ok) throw new Error('Country map unavailable')
      return response.json() as Promise<Record<string, CountryMapData>>
    }).catch(error => { mapDataPromise = undefined; throw error })
  }
  return (await mapDataPromise)[code]
}

/** Fit a longitude window across the International Date Line using the largest empty arc. */
export function countryProjection(country: CountryMapData): MapProjection {
  const points = country.polygons.flat(2)
  const lons = points.map(p => ((p[0] % 360) + 360) % 360).sort((a, b) => a - b)
  let largestGap = -1, start = 0
  for (let i = 0; i < lons.length; i++) {
    const a = lons[i]!, b = i === lons.length - 1 ? lons[0]! + 360 : lons[i + 1]!
    if (b - a > largestGap) { largestGap = b - a; start = b }
  }
  const lats = points.map(p => p[1])
  const latitude = (Math.min(...lats) + Math.max(...lats)) / 2
  return { centerLongitude: normalizeLongitude(start + (360 - largestGap) / 2), longitudeScale: Math.max(0.25, Math.cos(latitude * Math.PI / 180)) }
}

export function projectPosition(position: GeoPosition, projection: MapProjection): GeoPosition {
  return [normalizeLongitude(position[0] - projection.centerLongitude) * projection.longitudeScale, -position[1]]
}

export function unprojectPosition([x, y]: GeoPosition, projection: MapProjection): GeoPosition {
  return roundPosition([x / projection.longitudeScale + projection.centerLongitude, -y])
}

// Quadratic segments share tangents at the midpoints of successive samples.
export function pathForLine(line: GeoPosition[], projection: MapProjection): string {
  if (line.length < 2) return ''
  const points = line.map(p => projectPosition(p, projection))
  let path = 'M ' + points[0]!.join(',')
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!
    const [nx, ny] = points[i + 1]!
    path += ` Q ${x},${y} ${(x + nx) / 2},${(y + ny) / 2}`
  }
  return path + ' L ' + points[points.length - 1]!.join(',')
}

export function pathForRing(ring: GeoPosition[], projection: MapProjection, closed = true): string {
  if (!ring.length) return ''
  return `M ${ring.map(position => projectPosition(position, projection).join(',')).join(' L ')}${closed ? ' Z' : ''}`
}

export function pathForCountry(country: CountryMapData, projection: MapProjection): string {
  return country.polygons.flatMap(poly => poly.map(ring => pathForRing(ring, projection))).join(' ')
}

export function fitMapBounds(points: GeoPosition[], projection: MapProjection, aspect = 1.7): MapBounds {
  const positions = points.map(p => projectPosition(p, projection))
  if (!positions.length) return { x: -180, y: -90, width: 360, height: 180 }
  const xs = positions.map(p => p[0]), ys = positions.map(p => p[1])
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const width = Math.max((maxX - minX) * 1.18, (maxY - minY) * aspect * 1.18, 0.025)
  const height = width / aspect
  return { x: (minX + maxX - width) / 2, y: (minY + maxY - height) / 2, width, height }
}

export function countryBounds(country: CountryMapData, projection: MapProjection, mainOnly = false): MapBounds {
  const main = country.polygons.reduce<CountryPolygon | undefined>((largest, poly) => !largest || ringArea(poly[0] ?? []) > ringArea(largest[0] ?? []) ? poly : largest, undefined)
  return fitMapBounds(mainOnly && main ? main.flat() : country.polygons.flat(2), projection)
}
