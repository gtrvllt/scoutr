// Natural Earth 1:50m map units (public domain). Optional local GeoJSON argument.
import { readFile, writeFile } from 'node:fs/promises'
import { destinationFor } from './destination-regions.mjs'
const url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_map_units.geojson'
const data = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await (await fetch(url)).json()
const features = data.features.map(({ properties: p, geometry }) => {
  const code = /^[A-Z]{2}$/.test(p.ISO_A2_EH) ? p.ISO_A2_EH : null
  return { type: 'Feature', properties: { iso_a2: code, name: p.NAME_LONG || p.NAME }, geometry }
})
const regions = { 'US-HI': 'Hawaii', 'ES-CN': 'Canary Islands', 'PT-20': 'Azores', 'PT-30': 'Madeira' }
for (const [id, name] of Object.entries(regions)) {
  const parent = id.slice(0, 2)
  const separated = []
  for (const feature of [...features]) {
    if (feature.properties.iso_a2 !== parent || !feature.geometry) continue
    const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates
    const matching = polygons.filter(poly => destinationFor(parent, poly[0][0]) === id)
    if (!matching.length) continue
    separated.push(...matching)
    const remaining = polygons.filter(poly => !matching.includes(poly))
    if (!remaining.length) features.splice(features.indexOf(feature), 1)
    else feature.geometry = { type: 'MultiPolygon', coordinates: remaining }
  }
  if (!separated.length) throw new Error(`Missing islands for ${id}`)
  features.push({ type: 'Feature', properties: { iso_a2: id, name }, geometry: { type: 'MultiPolygon', coordinates: separated } })
}
const json = JSON.stringify({ type: 'FeatureCollection', features }, (_, value) =>
  typeof value === 'number' ? Number(value.toFixed(4)) : value)
await writeFile(new URL('../public/data/home-globe.geojson', import.meta.url), json + '\n')
