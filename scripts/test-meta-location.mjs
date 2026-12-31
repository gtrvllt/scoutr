import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathForLine, radiusRing, countryBounds, countryProjection, isGeoPosition, locationInCountry, makeMetaArea, parseMetaLocation, pointInCountry, projectPosition, unprojectPosition } from '../app/lib/metaLocation.ts'

const circlePoint = { type: 'Point', coordinates: [2.35, 48.8566], radiusKm: 25 }
const circleLocation = { countryCode: 'FR', point: circlePoint }
assert.deepEqual(parseMetaLocation(JSON.parse(JSON.stringify(circleLocation))), circleLocation)
assert.ok(Math.abs(radiusRing(circlePoint)[0][1] - 48.8566 - 25 / 111.195) < 0.00001)
assert.deepEqual(radiusRing({ ...circlePoint, radiusKm: 0 }), [])
for (const radiusKm of [-1, 251, '5', NaN]) {
  assert.equal(parseMetaLocation({ ...circleLocation, point: { ...circlePoint, radiusKm } }), null)
}

const data = JSON.parse(await readFile(new URL('../public/data/meta-location-countries.json', import.meta.url), 'utf8'))
assert.equal(Object.keys(data).length, 119)
for (const [id, parent, coordinates] of [['RE', 'FR', [55.5, -21.1]], ['US-HI', 'US', [-155.55, 19.6]], ['ES-CN', 'ES', [-16.54, 28.27]], ['PT-20', 'PT', [-25.67, 37.76]], ['PT-30', 'PT', [-16.91, 32.67]], ['MQ','FR',[-61.0,14.65]], ['GP','FR',[-61.7,16.15]], ['GF','FR',[-53.1,4.1]]]) {
  assert.ok(pointInCountry(coordinates, data[id]))
  assert.ok(!pointInCountry(coordinates, data[parent]))
  const location = { countryCode: id, point: { type: 'Point', coordinates } }
  assert.deepEqual(parseMetaLocation(location, id), location)
  assert.equal(parseMetaLocation(location, parent), null)
}
for (const [code, country] of Object.entries(data)) {
  assert.ok(country.polygons.length, `${code} must have country geometry`)
  const projection = countryProjection(country)
  const bounds = countryBounds(country, projection)
  assert.ok(Object.values(bounds).every(Number.isFinite), `${code} projection must be finite`)
  assert.ok(bounds.width > 0 && bounds.height > 0)
  const sample = country.polygons[0][0][0]
  const roundTrip = unprojectPosition(projectPosition(sample, projection), projection)
  assert.ok(Math.abs(sample[1] - roundTrip[1]) < 0.000002, `${code} latitude roundtrip`)
  assert.ok(Math.abs(sample[0] - roundTrip[0]) < 0.000002 || Math.abs(Math.abs(sample[0] - roundTrip[0]) - 360) < 0.000002, `${code} longitude roundtrip`)
}
const line = [[2.35, 48.8566], [2.4, 48.9], [2.5, 48.95]]
const drawing = { countryCode: 'FR', lines: [line] }
assert.deepEqual(parseMetaLocation(JSON.parse(JSON.stringify(drawing))), drawing)
assert.ok(locationInCountry(drawing, data.FR))
assert.ok(!locationInCountry(drawing, data.DE))
assert.match(pathForLine(line, countryProjection(data.FR)), /^M .* Q .* L /)
assert.deepEqual(parseMetaLocation({ ...circleLocation, lines: [line] }).lines, [line])
for (const lines of [[], [[]], [[line[0]]], [Array(129).fill(line[0])], Array(13).fill(line), [[line[0], [300, 91]]]]) {
  assert.equal(parseMetaLocation({ ...drawing, lines }), null)
}
assert.ok(pointInCountry([2.35, 48.8566], data.FR))
assert.ok(pointInCountry([-9.1393, 38.7223], data.PT))
assert.ok(!pointInCountry([-15, 38.7223], data.PT))
assert.ok(!pointInCountry([-0.1276, 51.5072], data.FR))
assert.ok(pointInCountry([13.405, 52.52], data.DE))
assert.ok(pointInCountry([-149.9003, 61.2181], data.US))
assert.ok(pointInCountry([178.45, -18.13], data.FJ ?? { polygons: [[[[177,-20],[179,-20],[179,-17],[177,-17],[177,-20]]]], places: [] }))
assert.ok(pointInCountry([177.5, 65.5], data.RU))
assert.ok(pointInCountry([-179.0, 67.0], data.RU))
assert.equal(isGeoPosition([0, NaN]), false)
assert.equal(isGeoPosition([181, 3]), false)
const area = makeMetaArea([[1, 47], [3, 47], [3, 49], [1, 49]])
assert.ok(area)
assert.ok(!makeMetaArea([[1,47],[3,49],[1,49],[3,47]]))
assert.ok(!makeMetaArea([[1,47],[2,47],[3,47]]))
assert.ok(!makeMetaArea([[1,47],[2,48],[1,47]]))
const location = parseMetaLocation({countryCode:'fr', area, point:{type:'Point',coordinates:[2.35,48.8566]}}, 'FR')
assert.ok(location)
assert.ok(locationInCountry(location, data.FR))
assert.equal(parseMetaLocation(location,'GB'),null)
assert.equal(parseMetaLocation({countryCode:'FR',area:{type:'Polygon',coordinates:[[[1,47],[3,47],[1,49]]]}},'FR'),null)
assert.equal(parseMetaLocation({countryCode:'FR',point:{type:'Point',coordinates:[999,0]}},'FR'),null)
assert.equal(parseMetaLocation({countryCode:'FR'},'FR'),null)
assert.ok(!locationInCountry({countryCode:'FR',point:{type:'Point',coordinates:[-0.1276,51.5072]}},data.FR))
console.log('119 destination projections, boundary checks, metadata validation and regional polygon tests passed.')
