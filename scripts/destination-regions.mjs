// Classify whole Natural Earth island polygons, never clip a mainland coastline.
export function destinationFor(code, [lon, lat]) {
  if (code === 'US' && lon > -162 && lon < -154 && lat > 18 && lat < 23) return 'US-HI'
  if (code === 'FR' && lon > 55 && lon < 56 && lat > -22 && lat < -20) return 'RE'
  if (code === 'ES' && lon > -19 && lon < -13 && lat > 27 && lat < 30) return 'ES-CN'
  if (code === 'PT' && lon > -18 && lon < -15 && lat > 30 && lat < 34) return 'PT-30'
  if (code === 'PT' && lon > -32 && lon < -24 && lat > 35 && lat < 41) return 'PT-20'
  return code
}
