// Rebuild the static educational map, no API key or billing required.
// Natural Earth 1:50m admin-0 boundaries and populated places, public domain:
// https://www.naturalearthdata.com/about/terms-of-use/
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { destinationFor } from './destination-regions.mjs'
const base = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
const readGeo = async (file, local) => {
  if (local) return JSON.parse(await readFile(local, 'utf8'))
  const response = await fetch(base + file)
  if (!response.ok) throw new Error(`Could not download ${file}: ${response.status}`)
  return response.json()
}
const countries = await readGeo('ne_50m_admin_0_countries.geojson', process.argv[2])
const places = await readGeo('ne_50m_populated_places_simple.geojson', process.argv[3])
const source = await readFile(new URL('../app/data/countries.ts', import.meta.url), 'utf8')
const codes = new Set([...source.matchAll(/code: "([A-Z]{2}(?:-[A-Z0-9]{1,3})?)"/g)].map(match => match[1]))
const output = Object.fromEntries([...codes].sort().map(code => [code, { polygons: [], places: [] }]))
const coordinates = pair => pair.slice(0, 2).map(n => Math.round(n * 1e4) / 1e4)
for (const { properties, geometry } of countries.features) {
  const country = output[properties.ISO_A2_EH]
  if (!country || !geometry) continue
  const polys = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  for (const poly of polys) {
    const id = destinationFor(properties.ISO_A2_EH, poly[0][0])
    output[id].polygons.push(poly.map(ring => ring.map(coordinates)))
  }
}
for (const { properties, geometry } of places.features) {
  const country = geometry && output[destinationFor(properties.iso_a2, geometry.coordinates)]
  if (!country || !geometry) continue
  country.places.push({ name: properties.name, coordinates: coordinates(geometry.coordinates), rank: Number(properties.rank_max || 0), capital: Boolean(properties.adm0cap) })
}
if (!output.RE.places.length) output.RE.places.push({ name: 'Saint-Denis', coordinates: [55.4481, -20.8823], rank: 10, capital: true })
for (const [id, name, coordinates] of [
  ['ES-CN', 'Santa Cruz de Tenerife', [-16.2518, 28.4636]],
  ['PT-20', 'Angra do Heroísmo', [-27.217, 38.655]],
  ['PT-20', 'Horta', [-28.626, 38.535]],
]) if (!output[id].places.some(place => place.name === name)) output[id].places.push({ name, coordinates, rank: 8, capital: false })
for (const [code, country] of Object.entries(output)) {
  if (!country.polygons.length) throw new Error(`Missing geometry for ${code}`)
  country.places.sort((a, b) => Number(b.capital) - Number(a.capital) || b.rank - a.rank || a.name.localeCompare(b.name))
}
const path = new URL('../public/data/', import.meta.url)
await mkdir(path, { recursive: true })
await writeFile(new URL('meta-location-countries.json', path), JSON.stringify(output))
