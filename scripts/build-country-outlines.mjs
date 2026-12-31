// Regenerate the local SVG path cache from the same Natural Earth data as HomeMap.
// Optional first argument: path to a downloaded countries.geojson.
import { readFile, writeFile } from 'node:fs/promises'
const source = 'https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/master/countries.geojson'
// --france ne_50m_admin_0_countries.geojson updates only metropolitan France.
const franceOnly = process.argv[2] === '--france'
const islandsOnly = process.argv[2] === '--islands-only'
const output = new URL('../app/data/countryOutlines.json', import.meta.url)
const data = islandsOnly ? { features: [] } : franceOnly ? JSON.parse(await readFile(process.argv[3], 'utf8')) : process.argv[2] ? JSON.parse(await readFile(process.argv[2], 'utf8')) : await (await fetch(source)).json()
const paths = franceOnly || islandsOnly ? JSON.parse(await readFile(output, 'utf8')) : {}
for (const { properties, geometry } of data.features) {
  if (franceOnly && properties.ADMIN !== 'France') continue
  const code = franceOnly ? 'FR' : properties.iso_a2
  if (!/^[A-Z]{2}$/.test(code) || !geometry) continue
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  // Keep the mainland legible when distant territories would dominate the bounds.
  const rings = polygons.map(([ring]) => ring).filter(ring =>
    code !== 'FR' || (ring[0][0] > -10 && ring[0][0] < 10 && ring[0][1] > 40))
  paths[code] = outline(rings, code)
}
function outline(rings, code) {
  const points = rings.flat()
  const lat = points.map(p => p[1])
  const top = Math.max(...lat)
  const height = top - Math.min(...lat)
  const longitude = x => ['RU', 'FJ'].includes(code) && x < 0 ? x + 360 : x
  const lon = points.map(p => longitude(p[0]))
  const left = Math.min(...lon)
  const ratio = Math.cos((top - height / 2) * Math.PI / 180)
  const width = (Math.max(...lon) - left) * ratio
  const scale = 492 / Math.max(width, height)
  const round = franceOnly ? n => Math.round(n * 10) / 10 : Math.round
  return rings.map(ring => 'M' + ring.map(([x, y]) =>
    [round(250 + ((longitude(x) - left) * ratio - width / 2) * scale),
     round(250 + (top - y - height / 2) * scale)].join(',')
  ).join(' ') + 'Z').join('')
}
// Reuse the same separated island rings as the location picker.
const destinations = JSON.parse(await readFile(new URL('../public/data/meta-location-countries.json', import.meta.url), 'utf8'))
// The old 110m US outline also contained Hawaii. Keep a legible mainland watermark.
paths.US = outline(destinations.US.polygons.map(poly => poly[0]).filter(ring =>
  ring[0][0] > -126 && ring[0][0] < -66 && ring[0][1] > 24 && ring[0][1] < 50), 'US')
for (const id of ['RE', 'US-HI', 'ES', 'PT', 'ES-CN', 'PT-20', 'PT-30', 'AS', 'BM', 'CC', 'CW', 'CX', 'FO', 'GU', 'IM', 'JE', 'MP', 'PR', 'VI', 'MQ', 'GP', 'GF', 'HK', 'MO']) {
  paths[id] = outline(destinations[id].polygons.map(poly => poly[0]), id)
}
await writeFile(output, JSON.stringify(paths, null, 2) + '\n')
