import assert from 'node:assert/strict'
import { countries, isDistinctAnswer } from '../app/data/countries.ts'
import { pickQuizDistractors } from '../app/lib/quizDistractors.ts'
import geography from '../app/data/countryNeighbors.json' with { type: 'json' }

const codes = countries.map(entry => entry.code).sort()
assert.equal(codes.length, 119)
for (const {code: child, parentCode: parent} of countries.filter(country => country.parentCode)) {
  assert.equal(isDistinctAnswer(child, parent), false)
  assert.equal(isDistinctAnswer(parent, child), false)
}
assert.deepEqual(Object.keys(geography).sort(), codes)
for (const code of codes) {
  const { borders, nearby } = geography[code]
  assert.deepEqual([...nearby].sort(), codes.filter(c => c !== code))
  for (const neighbor of borders.filter(c => codes.includes(c))) {
    assert.ok(geography[neighbor].borders.includes(code), `${code}/${neighbor}: asymmetric land border`)
  }
  const direct = new Set(borders.filter(c => codes.includes(c) && isDistinctAnswer(code, c)))
  const second = new Set(codes.filter(c => isDistinctAnswer(code, c) && !direct.has(c) &&
    geography[c].borders.some(border => borders.includes(border))))
  for (let run = 0; run < 50; run++) {
    const choices = pickQuizDistractors(code, codes.filter(option => isDistinctAnswer(code, option)))
    assert.equal(choices.length, 3)
    assert.equal(new Set(choices).size, 3)
    assert.ok(choices.every(c => c !== code && codes.includes(c)))
    assert.ok(choices.filter(c => direct.has(c)).length >= Math.min(2, direct.size))
    if (direct.size >= 2 && second.size) {
      const closestSecond = nearby.filter(c => second.has(c)).slice(0, 5)
      assert.ok(choices.some(c => closestSecond.includes(c)))
    }
  }
}
// Poland: two direct neighbors and one neighbor of a neighbor.
const pl = pickQuizDistractors('PL', codes, () => 0.5)
assert.equal(pl.filter(c => geography.PL.borders.includes(c)).length, 2)
assert.ok(!pl.includes('MN'))
// Island: closest available countries if no land-border paths.
assert.deepEqual(pickQuizDistractors('IS', codes), geography.IS.nearby.slice(0, 3))
assert.deepEqual(pickQuizDistractors('NZ', codes), geography.NZ.nearby.slice(0, 3))
assert.deepEqual(pickQuizDistractors('FR', ['FR','DE','DE','PL','ES']).sort(), ['DE','ES','PL'])
assert.equal(pickQuizDistractors('XX', codes).length, 3)
console.log(`${codes.length} countries · ${codes.length * 50} rounds: geographic priorities, unique answers, island fallbacks and missing-data fallback passed.`)
console.log('PL:', pl, 'IS:', pickQuizDistractors('IS', codes), 'JP:', pickQuizDistractors('JP', codes))
