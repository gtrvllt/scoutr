import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@supabase/supabase-js'
import { useSupabaseClient } from '~/lib/supabase.client'
import { validateUsername } from '~/lib/username'
import { normalizeMapColor } from '~/lib/mapColor'

type ProfileStatus = 'idle' | 'loading' | 'missing' | 'ready' | 'error'

export const useAuthStore = defineStore('auth', () => {
  const supabase = useSupabaseClient()
  const user = ref<User | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)
  const isLoginOpen = ref(false)
  const isLogged = computed(() => !!user.value)

  const username = ref<string | null>(null)
  const profileStatus = ref<ProfileStatus>('idle')
  const profileError = ref<string | null>(null)
  const savingUsername = ref(false)
  const editingUsername = ref(false)
  const hasUsername = computed(() => isLogged.value && profileStatus.value === 'ready' && !!username.value)
  const needsUsername = computed(() => isLogged.value && profileStatus.value === 'missing')
  const bio = computed(() => {
    const value = user.value?.user_metadata?.scoutr_bio
    return typeof value === 'string' ? value : ''
  })
  const mobileAdvancedTools = computed(() => user.value?.user_metadata?.scoutr_mobile_advanced_tools === true)

  const mapColor = computed(() => normalizeMapColor(user.value?.user_metadata?.scoutr_map_color))

  async function savePreference(data: { scoutr_bio: string } | { scoutr_mobile_advanced_tools: boolean } | { scoutr_map_color: string }) {
    if ('scoutr_map_color' in data) data = { scoutr_map_color: normalizeMapColor(data.scoutr_map_color) }
    const uid = user.value?.id
    if (!uid) return false
    try {
      const result = await supabase.auth.updateUser({ data })
      if (result.error || result.data.user?.id !== uid || user.value?.id !== uid) return false
      user.value = result.data.user
      return true
    } catch {
      return false
    }
  }

  // Public handles only; no provider names, emails or private auth metadata.
  const publicAuthors = ref<Record<string, string | null>>({})
  const authorRequests = new Map<string, Promise<void>>()
  let profileVersion = 0

  function setSessionUser(nextUser: User | null) {
    const changed = user.value?.id !== nextUser?.id
    user.value = nextUser
    if (!changed && nextUser && profileStatus.value !== 'idle') return

    const version = ++profileVersion
    username.value = null
    savingUsername.value = false
    editingUsername.value = false
    profileError.value = null
    profileStatus.value = nextUser ? 'loading' : 'idle'

    if (nextUser && import.meta.client) {
      // Do not call another Supabase method inside onAuthStateChange itself.
      // Deferred work also handles both OAuth callback and restored sessions.
      const uid = nextUser.id
      setTimeout(() => { void loadProfile(uid, version) }, 0)
    }
  }

  function isCurrentProfile(uid: string, version: number) {
    return user.value?.id === uid && profileVersion === version
  }

  async function loadProfile(uid: string, version: number) {
    if (!isCurrentProfile(uid, version)) return
    try {
      const { data, error: err } = await supabase.from('user_profiles').select('username').eq('user_id', uid).maybeSingle()
      if (!isCurrentProfile(uid, version)) return
      if (err) throw err
      username.value = data?.username ?? null
      profileStatus.value = username.value ? 'ready' : 'missing'
      profileError.value = null
    } catch {
      if (!isCurrentProfile(uid, version)) return
      // A missing migration, connectivity failure, or permission error is not
      // proof that the user has never chosen a username: do not show onboarding.
      username.value = null
      profileStatus.value = 'error'
      profileError.value = 'Account setup is unavailable. Try again later.'
    }
  }

  async function retryProfile() {
    const uid = user.value?.id
    if (!uid || savingUsername.value) return
    const version = ++profileVersion
    profileStatus.value = 'loading'
    profileError.value = null
    await loadProfile(uid, version)
  }

  function startEditingUsername() {
    if (!hasUsername.value) return
    profileError.value = null
    editingUsername.value = true
  }

  function stopEditingUsername() {
    if (savingUsername.value) return
    editingUsername.value = false
    profileError.value = null
  }

  async function saveUsername(raw: string): Promise<boolean> {
    const uid = user.value?.id
    const version = profileVersion
    const isEditing = editingUsername.value && hasUsername.value
    if (!uid || (!needsUsername.value && !isEditing) || savingUsername.value) return false
    const candidate = raw.trim()
    const validationError = validateUsername(candidate)
    if (validationError) {
      profileError.value = validationError
      return false
    }
    if (isEditing && candidate === username.value) {
      stopEditingUsername()
      return true
    }
    profileError.value = null
    savingUsername.value = true
    try {
      const query = isEditing
        ? supabase.from('user_profiles').update({ username: candidate }).eq('user_id', uid)
        : supabase.from('user_profiles').insert({ user_id: uid, username: candidate })
      const { data, error: err } = await query.select('username').single()
      if (!isCurrentProfile(uid, version)) return false
      if (err) {
        if (err.code === '23505') {
          if (isEditing) {
            profileError.value = 'This username is already taken. Choose another.'
            return false
          }
          // If another tab just claimed this user's row, use the saved handle.
          await loadProfile(uid, version)
          if (!isCurrentProfile(uid, version)) return false
          if (hasUsername.value) return true
          if (needsUsername.value) profileError.value = 'This username is already taken. Choose another.'
          return false
        }
        profileError.value = 'Could not save your username. Try again.'
        return false
      }
      if (typeof data?.username !== 'string') throw new Error('Missing username')
      username.value = data.username
      publicAuthors.value[uid] = data.username
      profileStatus.value = 'ready'
      profileError.value = null
      editingUsername.value = false
      return true
    } catch {
      if (isCurrentProfile(uid, version)) profileError.value = 'Could not save your username. Try again.'
      return false
    } finally {
      if (isCurrentProfile(uid, version)) savingUsername.value = false
    }
  }

  async function loadPublicAuthor(uid: string) {
    if (!import.meta.client || !uid || uid in publicAuthors.value) return
    const pending = authorRequests.get(uid)
    if (pending) return pending
    const request = (async () => {
      try {
        const { data, error: err } = await supabase.from('user_profiles').select('username').eq('user_id', uid).maybeSingle()
        if (!err) publicAuthors.value[uid] = data?.username ?? null
      } catch {
        // Missing tables/network errors do not expose private account metadata.
      }
    })()
    authorRequests.set(uid, request)
    try { await request } finally { authorRequests.delete(uid) }
  }

  async function loginWithProvider(provider: 'google' | 'github') {
    if (loading.value) return
    loading.value = true
    error.value = null
    try {
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/auth/callback` },
      })
      if (err) error.value = err.message
    } catch {
      error.value = 'Could not sign in. Please try again.'
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    error.value = null
    const { error: err } = await supabase.auth.signOut()
    if (err) {
      error.value = err.message
      return
    }
    setSessionUser(null)
  }

  async function fetchUser() {
    const { data } = await supabase.auth.getUser()
    setSessionUser(data.user)
  }

  return {
    user, loading, error, loginWithProvider, logout, fetchUser, isLoginOpen, isLogged, setSessionUser,
    username, profileStatus, profileError, savingUsername, hasUsername, needsUsername, editingUsername, bio, mobileAdvancedTools, mapColor, savePreference,
    startEditingUsername, stopEditingUsername, saveUsername, retryProfile, publicAuthors, loadPublicAuthor,
  }
})
