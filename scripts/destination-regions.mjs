// Classify whole Natural Earth island polygons, never clip a mainland coastline.
export function destinationFor(code, [lon, lat]) {
  if (code === 'US' && lon > -162 && lon < -154 && lat > 18 && lat < 23) return 'US-HI'
  if (code === 'FR' && lon > 55 && lon < 56 && lat > -22 && lat < -20) return 'RE'
  return code
}
