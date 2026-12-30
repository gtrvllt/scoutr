import type { Meta } from '~/types/meta'

export interface MetaCredit {
  id: string
  name: string
  author: string
  date: string
  source: string
  license: string
  url: string
  changes: string
}

export function readMetaCredit(meta: Pick<Meta, 'id' | 'name' | 'scoutr' | 'metadata'>): MetaCredit | null {
  if (!meta.scoutr || !meta.metadata) return null
  const m = meta.metadata
  const str = (key: string) => typeof m[key] === 'string' ? (m[key] as string).trim() : ''
  const source = str('image_source_url')
  const url = str('image_license_url')
  const author = str('image_credit')
  const license = str('image_license')
  if (!author || !license || !/^https?:\/\//i.test(source) || !/^https?:\/\//i.test(url)) return null
  return {
    id: meta.id,
    name: meta.name || 'Meta',
    author: [author, str('image_provider')].filter(Boolean).join(' via '),
    date: str('image_date'),
    source,
    license,
    url,
    changes: str('image_changes'),
  }
}
