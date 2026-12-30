import type { Meta } from '~/types/meta'
import { fetchOutdatedCount, fetchOwnMetaReport, reportMeta } from '~/lib/supabase.api'

type Status = 'guest' | 'checking' | 'ready' | 'saving' | 'reported' | 'checkError' | 'saveError' | 'countError'

export function useMetaReport(currentMeta: () => Meta | undefined, currentUser: () => string | undefined) {
  const status = ref<Status>('guest')
  let revision = 0

  async function check() {
    const request = ++revision
    const meta = currentMeta()
    const userId = currentUser()
    if (!meta || !userId) {
      status.value = 'guest'
      return
    }
    status.value = 'checking'
    try {
      const { data, error } = await fetchOwnMetaReport(meta.id, userId)
      if (error) throw error
      if (request === revision) status.value = data ? 'reported' : 'ready'
    } catch {
      if (request === revision) status.value = 'checkError'
    }
  }

  watch([currentMeta, currentUser], check, { immediate: true, flush: 'sync' })
  onScopeDispose(() => { revision++ })

  async function submit(reason: string, comment: string | null) {
    if (status.value === 'checkError') return check()
    const meta = currentMeta()
    if (!meta || !currentUser() || !['ready', 'saveError', 'countError'].includes(status.value)) return
    const request = ++revision
    let recorded = status.value === 'countError'
    status.value = 'saving'
    try {
      if (!recorded) {
        const { error } = await reportMeta(meta.id, reason, comment)
        if (error && error.code !== '23505') throw error
        recorded = true
      }
      const { data, error } = await fetchOutdatedCount(meta.id)
      if (error || !data) throw error
      // The quiz and the Pinia list share this meta. Never increment the server count locally.
      meta.outdated_reports = data.outdated_reports
      if (request === revision) status.value = 'reported'
    } catch {
      if (request === revision) status.value = recorded ? 'countError' : 'saveError'
    }
  }

  return { status, submit }
}
