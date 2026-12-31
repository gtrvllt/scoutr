// Run after npm run build. A read-only local REST fixture replaces Supabase for this process.
import { createServer } from 'node:http'
import { countries } from '../app/data/countries.ts'

const rows = countries.map(({code, name, continent}) => ({code, name, continent, isCovered: true}))
const metas = [
  ['US-HI', 'Nā Pali coastline', [-159.62, 22.16]],
  ['RE', 'Cirque de Mafate', [55.42, -21.05]],
  ['ES-CN', 'Teide', [-16.54, 28.27]],
  ['PT-20', 'São Miguel', [-25.67, 37.76]],
  ['PT-30', 'Madeira landscape', [-16.91, 32.67]],
].map(([id, name, coordinates], index) => {
  const entry = countries.find(c => c.code === id)
  return {
    id: '00000000-0000-4000-8000-00000000000' + index, name, description: 'Local preview · ' + entry.credit.author,
    tags: ['Landscape'], country_code: entry.parentCode, destination_id: id,
    scoutr: false, outdated_reports: 0, image_url: entry.imageUrl,
    metadata: { location: { countryCode: id, point: { type: 'Point', coordinates } } },
  }
})
const api = createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  res.setHeader('Access-Control-Allow-Origin', 'http://127.0.0.1:4197')
  res.setHeader('Access-Control-Allow-Headers', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Content-Type', 'application/json')
  if (req.method === 'OPTIONS') return res.writeHead(204).end()
  if (req.method !== 'GET') return res.writeHead(405).end('{}')
  let data = url.pathname === '/rest/v1/metas' ? metas : url.pathname === '/rest/v1/countries' ? rows : []
  for (const [field, filter] of url.searchParams) {
    if (filter.startsWith('eq.')) data = data.filter(row => row[field] === filter.slice(3))
    if (filter.startsWith('in.')) data = data.filter(row => filter.slice(4, -1).split(',').includes(row[field]))
  }
  res.end(JSON.stringify(req.headers.accept?.includes('vnd.pgrst.object') ? data[0] ?? null : data))
})
api.listen(4198, '127.0.0.1', async () => {
  Object.assign(process.env, {
    NITRO_HOST: '127.0.0.1', NITRO_PORT: '4197',
    NUXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:4198',
    NUXT_PUBLIC_SUPABASE_ANON_KEY: 'local-preview',
    NUXT_SUPABASE_SERVICE_ROLE_KEY: '',
  })
  await import('../.output/server/index.mjs')
})
