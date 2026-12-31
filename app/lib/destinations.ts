import { countries } from '../data/countries'
import type { Meta } from '../types/meta'

export const destinations = new Map(countries.map(entry => [entry.code, entry]))

// Old records only have a country code. Never infer a territory from the parent alone.
export function destinationId(meta: Pick<Meta, 'destination_id' | 'country_code'>) {
  return meta.destination_id ?? meta.country_code
}

export function flagCode(id: string) {
  return id.includes('-') ? destinations.get(id)?.parentCode ?? '' : id
}

export function destinationFlag(id: string) {
  const code = flagCode(id.toUpperCase())
  return /^[A-Z]{2}$/.test(code)
    ? String.fromCodePoint(...[...code].map(char => 127397 + char.charCodeAt(0)))
    : '🏳️'
}

export function searchName(name: string) {
  return name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}
