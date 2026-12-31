// Natural Earth 1:50m map units (public domain). Optional local GeoJSON argument.
import { readFile, writeFile } from 'node:fs/promises'
import { destinationFor } from './destination-regions.mjs'
const url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_map_units.geojson'
const data = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await (await fetch(url)).json()
const features = data.features.map(({ properties: p, geometry }) => {
  const code = /^[A-Z]{2}$/.test(p.ISO_A2_EH) ? p.ISO_A2_EH : null
  return { type: 'Feature', properties: { iso_a2: code, name: p.NAME_LONG || p.NAME }, geometry }
})
const us = features.find(f => f.properties.iso_a2 === 'US')
const hawaii = us.geometry.coordinates.filter(poly => destinationFor('US', poly[0][0]) === 'US-HI')
if (!hawaii.length) throw new Error('Missing Hawaiian islands')
us.geometry.coordinates = us.geometry.coordinates.filter(poly => !hawaii.includes(poly))
features.push({ type: 'Feature', properties: { iso_a2: 'US-HI', name: 'Hawaii' },
  geometry: { type: 'MultiPolygon', coordinates: hawaii } })
const json = JSON.stringify({ type: 'FeatureCollection', features }, (_, value) =>
  typeof value === 'number' ? Number(value.toFixed(4)) : value)
await writeFile(new URL('../public/data/home-globe.geojson', import.meta.url), json + '\n')
