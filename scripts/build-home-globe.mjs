// Natural Earth 1:50m map units (public domain). Optional local GeoJSON argument.
import { readFile, writeFile } from 'node:fs/promises'
const url = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_map_units.geojson'
const data = process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await (await fetch(url)).json()
const features = data.features.map(({ properties: p, geometry }) => {
  const code = /^[A-Z]{2}$/.test(p.ISO_A2_EH) ? p.ISO_A2_EH : null
  return { type: 'Feature', properties: { iso_a2: code, name: p.NAME_LONG || p.NAME }, geometry }
})
const json = JSON.stringify({ type: 'FeatureCollection', features }, (_, value) =>
  typeof value === 'number' ? Number(value.toFixed(4)) : value)
await writeFile(new URL('../public/data/home-globe.geojson', import.meta.url), json + '\n')
