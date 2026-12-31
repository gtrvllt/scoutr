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
// Reuse the map-unit polygons for separately represented overseas destinations,
// including those absent from the admin-0 sovereign country dataset.
const dedicatedUnits = [["AS", "Pago Pago", [-170.702, -14.278]], ["BM", "Hamilton", [-64.78, 32.294]], ["CC", "West Island", [96.831, -12.188]], ["CW", "Willemstad", [-68.933, 12.109]], ["CX", "Flying Fish Cove", [105.677, -10.425]], ["FO", "Tórshavn", [-6.771, 62.011]], ["GU", "Hagåtña", [144.75, 13.475]], ["IM", "Douglas", [-4.481, 54.152]], ["JE", "Saint Helier", [-2.107, 49.187]], ["MP", "Saipan", [145.75, 15.18]], ["PR", "San Juan", [-66.105, 18.453]], ["VI", "Charlotte Amalie", [-64.93, 18.341]], ["MQ", "Fort-de-France", [-61.07, 14.61]], ["GP", "Basse-Terre", [-61.73, 15.996]], ["GF", "Cayenne", [-52.324, 4.938]], ["HK", "Hong Kong", [114.169, 22.319]], ["MO", "Macau", [113.54, 22.198]]]
const globe = JSON.parse(await readFile(new URL('../public/data/home-globe.geojson', import.meta.url), 'utf8'))
for (const [id, name, capital] of dedicatedUnits) {
  const features = globe.features.filter(feature => feature.properties.iso_a2 === id)
  if (!features.length) throw new Error(`Missing map unit for ${id}`)
  output[id].polygons = features.flatMap(({ geometry }) => geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates)
  if (!output[id].places.length) output[id].places.push({ name, coordinates: capital, rank: 10, capital: true })
}
for (const [code, country] of Object.entries(output)) {
  if (!country.polygons.length) throw new Error(`Missing geometry for ${code}`)
  country.places.sort((a, b) => Number(b.capital) - Number(a.capital) || b.rank - a.rank || a.name.localeCompare(b.name))
}
const path = new URL('../public/data/', import.meta.url)
await mkdir(path, { recursive: true })
await writeFile(new URL('meta-location-countries.json', path), JSON.stringify(output))
