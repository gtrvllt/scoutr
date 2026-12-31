// Rebuild the static quiz geography from the project's Natural Earth map data.
// Border lists are land borders; overseas territories are treated separately
// from metropolitan countries for this educational quiz. Non-playable border
// codes are retained so second-degree neighbors can cross them.
import { readFile, writeFile } from 'node:fs/promises'

const bordersText = `
AD ES FR
AE OM SA
AL GR ME MK XK
AM AZ GE IR TR
AR BO BR CL PY UY
AT CH CZ DE HU IT LI SI SK
AU
BD IN MM
BE DE FR LU NL
BG GR MK RO RS TR
BO AR BR CL PE PY
BR AR BO CO GF GY PE PY SR UY VE
BT CN IN
BW NA ZA ZM ZW
CA GL US
CH AT DE FR IT LI
CL AR BO PE
CN AF BT HK IN KG KP KZ LA MM MN MO NP PK RU TJ VN
CO BR EC PA PE VE
CR NI PA
CY
CZ AT DE PL SK
DE AT BE CH CZ DK FR LU NL PL
DK DE
DO HT
EC CO PE
EE LV RU
EG IL LY PS SD
ES AD FR PT GI MA
ES-CN
FI NO RU SE
FR AD BE CH DE ES IT LU MC
GB IE
GE AM AZ RU TR
GH BF CI TG
GL CA
GR AL BG MK TR
GT BZ HN MX SV
HR BA HU ME RS SI
HU AT HR RO RS SI SK UA
ID MY PG TL
IE GB
IL EG JO LB PS SY
IN BD BT CN MM NP PK
IS
IT AT CH FR SI SM VA
JO IL IQ PS SA SY
JP
KE ET SO SS TZ UG
KG CN KZ TJ UZ
KH LA TH VN
KR KP
LK
LS ZA
LT BY LV PL RU
LU BE DE FR
LV BY EE LT RU
MA DZ EH ES
ME AL BA HR RS XK
MG
MK AL BG GR RS XK
MN CN RU
MX BZ GT US
MY BN ID TH
NG BJ CM NE TD
NL BE DE
NO FI RU SE
NP CN IN
NZ
PA CO CR
PE BO BR CL CO EC
PH
PL BY CZ DE LT RU SK UA
PS EG IL JO
PT ES
PT-20
PT-30
PY AR BO BR
RO BG HU MD RS UA
RS BA BG HR HU ME MK RO XK
RU AZ BY CN EE FI GE KP KZ LT LV MN NO PL UA
RW BI CD TZ UG
SE FI NO
SG
SI AT HR HU IT
SK AT CZ HU PL UA
SN GM GN GW ML MR
SZ MZ ZA
TH KH LA MM MY
TN DZ LY
TR AM AZ BG GE GR IQ IR SY
TW
TZ BI CD KE MW MZ RW UG ZM
UA BY HU MD PL RO RU SK
UG CD KE RW SS TZ
RE
US-HI
US CA MX
UY AR BR
VN CN KH LA
ZA BW LS MZ NA SZ ZW
ZW BW MZ ZA ZM
AS
BM
CC
CW
CX
FO
GU
IM
JE
MP
PR
VI
MQ
GP
GF BR SR
HK CN
MO CN
`
const borders = Object.fromEntries(bordersText.trim().split('\n').map(line => {
  const [code, ...neighbors] = line.trim().split(/\s+/)
  return [code, neighbors.sort()]
}))
const map = JSON.parse(await readFile(new URL('../public/data/meta-location-countries.json', import.meta.url), 'utf8'))
const codes = Object.keys(map).sort()
if (codes.join() !== Object.keys(borders).sort().join()) throw new Error('Border data must cover every quiz country')

// A shared border always wins. For island and isolated-country fallbacks,
// rank by the shortest great-circle distance between populated places.
// This uses the existing local coordinates and avoids a runtime API request.
const radians = degrees => degrees * Math.PI / 180
const haversine = ([x1, y1], [x2, y2]) => {
  const a = Math.sin(radians(y2 - y1) / 2) ** 2 +
    Math.cos(radians(y1)) * Math.cos(radians(y2)) * Math.sin(radians(x2 - x1) / 2) ** 2
  return a // monotonic with great-circle distance
}
const places = Object.fromEntries(codes.map(code => [code,
  map[code].places
    .filter(p => code !== 'FR' || (p.coordinates[0] > -6 && p.coordinates[0] < 10 && p.coordinates[1] > 40))
    .slice(0, 40).map(p => p.coordinates)]))
const distance = (a, b) => {
  let min = Infinity
  for (const p of places[a]) for (const q of places[b]) min = Math.min(min, haversine(p, q))
  return min
}
const result = Object.fromEntries(codes.map(code => {
  const nearest = codes.filter(c => c !== code)
    .map(c => [c, distance(code, c)])
    .sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]))
    .map(([c]) => c)
  return [code, { borders: borders[code], nearby: nearest }]
}))
// Keep every list ordered so the cache can work with any future choice pool.
await writeFile(new URL('../app/data/countryNeighbors.json', import.meta.url), '{\n' + Object.entries(result).map(([code, value]) => '  ' + JSON.stringify(code) + ': ' + JSON.stringify(value)).join(',\n') + '\n}\n')
