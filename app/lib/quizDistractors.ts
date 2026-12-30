import countryNeighbors from '../data/countryNeighbors.json' with { type: 'json' }

type Geography = { borders: string[]; nearby: string[] }
const geography: Record<string, Geography> = countryNeighbors

function shuffle<T>(values: T[], random: () => number): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/** Two direct neighbors and one second-degree neighbor where possible.
 * The question destination doesn't constrain alternatives: nearby countries
 * must remain valid even if the player is practicing a single country.
 */
export function pickQuizDistractors(correctCode: string, pool: readonly string[], random = Math.random): string[] {
  const candidates = [...new Set(pool)].filter(code => code !== correctCode)
  const directBorders = new Set(geography[correctCode]?.borders ?? [])
  const direct = shuffle(candidates.filter(code => directBorders.has(code)), random)
  // Second-degree paths may pass through a country not available in Scout.
  const nearby = geography[correctCode]?.nearby ?? []
  const secondCodes = new Set(candidates.filter(code => !directBorders.has(code) &&
    geography[code]?.borders.some(border => directBorders.has(border))))
  // A second-degree border through a very large country can be thousands of
  // kilometers away. Randomize only among the closest such alternatives.
  const second = shuffle(nearby.filter(code => secondCodes.has(code)).slice(0, 5), random)

  const result = direct.slice(0, 2)
  result.push(...second.slice(0, 3 - result.length))
  // If there are no second-degree candidates, use the other land neighbors.
  result.push(...direct.slice(2, 2 + 3 - result.length))

  const allowed = new Set(candidates)
  for (const code of nearby) {
    if (result.length >= 3) break
    if (allowed.has(code) && !result.includes(code)) result.push(code)
  }
  // Last resort for future country codes without geography data.
  if (result.length < 3) {
    result.push(...shuffle(candidates.filter(code => !result.includes(code)), random).slice(0, 3 - result.length))
  }
  return result
}
