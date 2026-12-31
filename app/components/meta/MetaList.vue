<template>
  <section class="space-y-8">
    <EditMeta v-model="editOpen" :meta="editingMeta" @meta-updated="handleMetaUpdated" />
    <div v-if="groupedMetas.length > 1" class="tag-index-anchor hidden lg:block" :inert="creating">
      <nav aria-label="Jump to tag" class="tag-index" :class="{ 'tag-index-all': !countryCode }">
        <a v-for="(group, i) in groupedMetas" :key="group.tag" :href="`#${groupId(i)}`"
          @click="jumpTarget = i" :aria-current="activeGroup === i ? 'location' : undefined" :aria-label="group.tag">
          <span aria-hidden="true">{{ group.tag }}</span>
        </a>
      </nav>
    </div>
    <div class="tags-container">
      <AddMeta v-if="country.code" ref="countryForm" :country="country.code && country.name ? { code: country.code, name: country.name } : null" @meta-added="handleMetaAdded" />

      <div v-if="!countryCode" class="grid items-center gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)_12rem]">
        <input v-model="metaSearch" type="search" aria-label="Search metas" placeholder="Search titles and descriptions"
          class="min-w-0 w-full border border-black rounded-none px-4 h-12" />
        <input v-model="tagSearch" type="search" aria-label="Search meta tags" placeholder="Search meta tags"
          class="min-w-0 w-full border border-black rounded-none px-4 h-12" />
        <div class="relative w-full min-w-0">
          <select v-model="countryFilter" aria-label="Filter by country"
            class="w-full h-12 appearance-none pl-4 pr-10 border border-black rounded-none cursor-pointer focus-visible:outline-black">
            <option value="">All countries</option>
            <option v-for="c in availableCountries" :key="c.code" :value="c.code">{{ c.name }}</option>
          </select>
          <svg aria-hidden="true" class="absolute right-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
            <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </div>
      </div>
      <div v-else-if="metas.length" class="mt-6 space-y-4" :inert="creating">
        <NuxtLink v-if="metas.some(isQuizMeta)" :to="{ path: '/quizz', query: { country: countryCode } }"
          class="inline-flex items-center min-h-11 font-semibold underline">Practice {{ country.name }} →</NuxtLink>
        <div class="flex justify-between gap-3">
          <input v-model="metaSearch" :disabled="!metas.length" type="search" aria-label="Search meta" placeholder="Search meta"
            class="min-w-0 w-3/5 border border-black rounded-none px-3 sm:px-6 h-12 placeholder:text-black" />
          <div class="relative w-2/5 sm:w-1/4">
            <select v-model="sortOrder" :disabled="!metas.length" aria-label="Sort by"
              class="w-full h-full appearance-none border border-black rounded-none pl-1 pr-5 text-sm sm:px-8 sm:text-base text-center cursor-pointer">
                <option value="asc">A–Z</option>
              <option value="desc">Z–A</option>
              <option value="recent">Last edited</option>
            </select>
            <svg aria-hidden="true" class="absolute right-1 sm:right-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none" viewBox="0 0 16 16" fill="none">
              <path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </div>
        </div>
        <div class="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5">
          <button v-for="tag in visibleTags" :key="tag" type="button" :aria-pressed="isTagSelected(tag)"
            class="country-tag border border-black min-h-11 px-1 text-sm wrap-anywhere cursor-pointer aria-pressed:bg-black aria-pressed:text-white inline-flex items-center justify-center gap-1"
            @click="toggleFilter(tag)">
            <img v-if="tag === APPROVED_TAG" src="/favicon.svg" alt="" class="size-4 shrink-0 brightness-0" :class="{ invert: approvedOnly }" />
            <span>{{ tagLabel(tag) }}</span>
          </button>
        </div>
        <div class="flex justify-center gap-6 text-sm font-semibold">
          <button v-if="tagOptions.length > 6" :aria-expanded="allTagsOpen" class="cursor-pointer" @click="allTagsOpen = !allTagsOpen">
            {{ allTagsOpen ? '⌃  Show fewer tags  ⌃' : '⌄  Show all tags  ⌄' }}
          </button>
          <button v-if="filterCount" class="underline cursor-pointer" @click="clearTags">Reset tags</button>
        </div>
      </div>
      <div v-if="!countryCode && tagOptions.length" class="mt-6">
        <div class="tag-strip" role="group" aria-label="Filter by tag">
          <div v-for="(row, index) in tagRows" :key="index" class="tag-row">
            <button v-for="tag in row" :key="tag" type="button" :aria-pressed="isTagSelected(tag)"
              class="tag-button inline-flex items-center gap-1.5 cursor-pointer" @click="toggleFilter(tag)">
              <img v-if="tag === APPROVED_TAG" src="/favicon.svg" alt="" class="size-4 shrink-0 brightness-0" :class="{ invert: approvedOnly }" />
              {{ tagLabel(tag) }}
            </button>
          </div>
          <span v-if="!matchingTags.length" class="text-sm">No matching tags.</span>
        </div>
        <button v-if="filterCount" type="button" class="mt-2 text-sm underline cursor-pointer" @click="clearTags">
          Reset tags ({{ filterCount }})
        </button>
      </div>
    </div>

    <div :inert="creating">
      <div v-if="loading" class="text-sm text-neutral-500">Loading metas…</div>
      <p v-else-if="error" class="text-sm text-black">{{ error }}</p>
      <p v-else-if="!filteredMetas.length" class="text-sm text-neutral-500">
        {{ onlyMyMetas && !scopedMetas.length ? 'You haven’t created any metas yet.' : countryFilter || searchTerms.length || filterCount ? 'No matching metas.' : countryCode ? 'No metas for this country yet.' : 'No metas yet.' }}
        <NuxtLink v-if="countryCode && !metas.length" to="/metas" class="block mt-3 underline text-black">Explore all metas →</NuxtLink>
        <button v-else-if="scopedMetas.length" class="ml-2 underline" @click="metaSearch = ''; countryFilter = ''; clearTags()">Clear filters</button>
      </p>

      <div v-else ref="groupList" class="space-y-10">
        <div v-for="(group, i) in groupedMetas" :key="group.tag" :id="groupId(i)" class="tag-group" :class="countryCode ? 'space-y-8' : 'space-y-4'">
          <h2 class="flex items-center gap-2 font-bold" :class="countryCode ? 'text-2xl sm:text-3xl' : 'text-xl'">
            <img v-if="approvedOnly" src="/favicon.svg" alt="" class="size-5 shrink-0 brightness-0" />
            {{ group.tag }}
            <span class="text-neutral-400">›</span>
          </h2>
          <MetaItem v-for="meta in group.metas" :key="meta.id" :meta="meta" :open-on-mount="!!countryCode && route.query.meta === meta.id && group.tag === focusGroup" @edit="handleMetaEdit"
            @filter-tag="activateTag" @reselect-tag="applyRouteTag" @updated="handleMetaUpdated" @deleted="handleMetaDeleted" @error="handleMetaError" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { destinationId, destinations } from '~/lib/destinations'
import { computed, ref, watch } from 'vue'
import AddMeta from '@/components/meta/AddMeta.vue'
import EditMeta from '@/components/meta/EditMeta.vue'
import MetaItem from '@/components/Metas/MetaItem.vue'
import type { Meta } from '@/types/meta'
import { useSupabaseClient } from '~/lib/supabase.client'
import { countries } from '~/data/countries'
import { isQuizMeta } from '~/lib/quizEligibility'
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ country: { code: string | null; name?: string }; onlyMyMetas?: boolean }>()

const route = useRoute()
const supabase = useSupabaseClient()
const toast = useToast()
const authStore = useAuthStore()
const metas = ref<Meta[]>([])
const scopedMetas = computed(() => {
  if (!props.onlyMyMetas) return metas.value
  const userId = authStore.user?.id
  return userId ? metas.value.filter(meta => meta.user_id === userId) : []
})
const countryFilter = ref('')
const availableCountries = computed(() => {
  const codes = new Set(scopedMetas.value.map(destinationId))
  return countries.filter(c => codes.has(c.code))
})
const tagNames = computed(() => [...new Set(scopedMetas.value.flatMap(m => normalizeTags(m.tags)))].sort())
const selectedTags = ref<string[]>([])
// Virtual editorial filter: unlike user-defined tags this derives only from the
// protected boolean on the meta, never from an editable tag string.
const APPROVED_TAG = Symbol('scoutr-approved')
type TagOption = string | typeof APPROVED_TAG
const approvedOnly = ref(false)
const hasApproved = computed(() => scopedMetas.value.some(meta => meta.scoutr === true))
const tagOptions = computed<TagOption[]>(() => hasApproved.value ? [APPROVED_TAG, ...tagNames.value] : tagNames.value)
const tagLabel = (tag: TagOption) => tag === APPROVED_TAG ? 'Scoutr approved' : tag
const isTagSelected = (tag: TagOption) => tag === APPROVED_TAG ? approvedOnly.value : selectedTags.value.includes(tag)
const filterCount = computed(() => selectedTags.value.length + Number(approvedOnly.value))
watch(() => props.onlyMyMetas, () => {
  if (!availableCountries.value.some(c => c.code === countryFilter.value)) countryFilter.value = ''
  selectedTags.value = selectedTags.value.filter(tag => tagNames.value.includes(tag))
  if (!hasApproved.value) approvedOnly.value = false
})
const loading = ref(false)
const error = ref<string | null>(null)
const metaSearch = ref('')
const allTagsOpen = ref(false)
const sortOrder = ref<'asc' | 'desc' | 'recent'>('asc')
const normalizeSearch = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const searchTerms = computed(() => normalizeSearch(metaSearch.value).trim().split(/\s+/).filter(Boolean))
const tagSearch = ref('')
const tagQuery = computed(() => normalizeSearch(tagSearch.value.trim()))
const matchesTag = (tag: string) => normalizeSearch(tag).includes(tagQuery.value)
const rankedTags = computed(() => {
  const counts = new Map<string, number>()
  for (const meta of scopedMetas.value) {
    for (const tag of new Set<string>(normalizeTags(meta.tags))) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.keys()].sort((a, b) =>
    counts.get(b)! - counts.get(a)! || a.localeCompare(b, 'en'))
})
const matchingTags = computed<TagOption[]>(() => {
  const options: TagOption[] = hasApproved.value ? [APPROVED_TAG, ...rankedTags.value] : rankedTags.value
  return options.filter(tag => matchesTag(tagLabel(tag)))
})
const tagRows = computed(() => {
  const tags = matchingTags.value
  const split = Math.ceil(tags.length / 2)
  return [tags.slice(0, split), tags.slice(split)].filter(row => row.length)
})
const visibleTags = computed(() => allTagsOpen.value ? tagOptions.value : tagOptions.value.slice(0, 6))
const editOpen = ref(false)
const editingMeta = ref<Meta | null>(null)

const countryForm = ref<InstanceType<typeof AddMeta> | null>(null)
const creating = computed(() => countryForm.value?.isCreating ?? false)
const countryCode = computed(() => props.country.code?.toUpperCase?.() || null)

const refresh = async () => {
  loading.value = true
  error.value = null
  try {
    const id = countryCode.value
    let metasQuery = supabase.from('metas').select('*')
    if (id) {
      const parent = destinations.get(id)?.parentCode
      metasQuery = parent ? metasQuery.in('country_code', [id, parent]) : metasQuery.eq('country_code', id)
    }
    const metasRes = await metasQuery.order('id', { ascending: false })
    if (metasRes.error) throw metasRes.error
    if (countryCode.value !== id) return
    metas.value = (metasRes.data ?? []).filter(meta => !id || destinationId(meta) === id)
  } catch (err: any) {
    console.error(err)
    error.value = err?.message ?? 'Could not load metas'
  } finally {
    loading.value = false
  }
}

defineExpose({ refresh, creating })

watch(countryCode, async () => {
  selectedTags.value = []
  approvedOnly.value = false
  metaSearch.value = ''
  tagSearch.value = ''
  allTagsOpen.value = false
  sortOrder.value = 'asc'
  await refresh()
}, { immediate: true })

const normalizeTags = (value: Meta['tags']) => {
  if (!value) return [] as string[]
  if (Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) return parsed
      return value.split(',').map((tag) => tag.trim()).filter(Boolean)
    } catch {
      return value.split(',').map((tag) => tag.trim()).filter(Boolean)
    }
  }
  return []
}

const alphabet = new Intl.Collator('en', { sensitivity: 'base', numeric: true })
const lastEdited = (meta: Meta) => Date.parse(meta.edit_date || meta.add_date || '') || 0
const compareLabels = (a: string, b: string) =>
  alphabet.compare(a.trim(), b.trim()) * (sortOrder.value === 'desc' ? -1 : 1)

const filteredMetas = computed(() => {
  const base = scopedMetas.value.filter((meta) => {
    if (countryFilter.value && destinationId(meta) !== countryFilter.value) return false
    if (approvedOnly.value && meta.scoutr !== true) return false
    const searchableText = normalizeSearch([meta.title, meta.name, meta.description].filter(Boolean).join(' '))
    if (!searchTerms.value.every(term => searchableText.includes(term))) return false
    if (!selectedTags.value.length) return true
    const tags = normalizeTags(meta.tags)
    return tags.some((tag) => selectedTags.value.includes(tag))
  })

  if (!countryCode.value) return base
  return base.sort((a, b) => {
    const recent = sortOrder.value === 'recent' ? lastEdited(b) - lastEdited(a) : 0
    return recent || compareLabels(a.title || a.name || 'Meta', b.title || b.name || 'Meta')
  })
})

const emit = defineEmits<{ 'result-count': [count: number]; 'show-all-owners': [] }>()
watch(() => filteredMetas.value.length, count => emit('result-count', count), { immediate: true })

const groupedMetas = computed(() => {
  if (approvedOnly.value) return [{ tag: 'Scoutr approved', metas: filteredMetas.value }]
  const groups: Record<string, Meta[]> = {}
  for (const meta of filteredMetas.value) {
    const tags = normalizeTags(meta.tags)
    const metaTags = tags.length ? tags : ['Untagged']
    for (const tag of metaTags) {
      if (!groups[tag]) groups[tag] = []
      groups[tag].push(meta)
    }
  }
  return Object.entries(groups)
    .sort(([a, first], [b, second]) => {
      if (countryCode.value) {
        // Each group already contains its most recently edited meta first in recent mode.
        const recent = sortOrder.value === 'recent' ? lastEdited(second[0]!) - lastEdited(first[0]!) : 0
        return recent || compareLabels(a, b)
      }
      const ia = tagNames.value.indexOf(a)
      const ib = tagNames.value.indexOf(b)
      if (ia === -1 && ib === -1) return a.localeCompare(b)
      if (ia === -1) return 1
      if (ib === -1) return -1
      return ia - ib
    })
    .map(([tag, metas]) => ({ tag, metas }))
})

const groupId = (index: number) => `${countryCode.value ? 'country' : 'meta'}-tag-${index}`
const groupList = useTemplateRef<HTMLElement>('groupList')
const activeGroup = ref(0)
const jumpTarget = ref<number | null>(null)

watch(jumpTarget, index => {
  if (index !== null) activeGroup.value = index
})

watch([groupList, groupedMetas], ([list, groups], _, onCleanup) => {
  if (!list || groups.length < 2) return
  const sections = list.querySelectorAll<HTMLElement>('.tag-group')
  jumpTarget.value = null
  let lastScroll = window.scrollY
  function updateActiveGroup() {
    // The last heading may never reach the reading line on a short page.
    const bottom = window.scrollY + window.innerHeight
    const atEnd = window.scrollY > 0 && bottom >= document.documentElement.scrollHeight - 1
    if (window.scrollY < lastScroll || !atEnd) jumpTarget.value = null
    lastScroll = window.scrollY
    if (atEnd) {
      activeGroup.value = jumpTarget.value ?? sections.length - 1
      return
    }
    const line = Math.max(120, window.innerHeight / 3)
    let index = 0
    for (const section of sections) {
      if (section.getBoundingClientRect().top > line) break
      index++
    }
    activeGroup.value = Math.max(0, index - 1)
  }
  const observer = new ResizeObserver(updateActiveGroup)
  observer.observe(list)
  window.addEventListener('scroll', updateActiveGroup, { passive: true })
  window.addEventListener('resize', updateActiveGroup)
  updateActiveGroup()
  onCleanup(() => {
    observer.disconnect()
    window.removeEventListener('scroll', updateActiveGroup)
    window.removeEventListener('resize', updateActiveGroup)
  })
}, { flush: 'post' })

const focusGroup = computed(() => groupedMetas.value.find(group =>
  group.metas.some(meta => meta.id === route.query.meta))?.tag)

const toggleTag = (tag: string) => {
  if (selectedTags.value.includes(tag)) {
    selectedTags.value = selectedTags.value.filter((t) => t !== tag)
  } else {
    selectedTags.value = [...selectedTags.value, tag]
  }
}

const toggleFilter = (tag: TagOption) => {
  if (tag === APPROVED_TAG) approvedOnly.value = !approvedOnly.value
  else toggleTag(tag)
}

const activateTag = async (tag: string) => {
  if (!matchesTag(tag)) tagSearch.value = ''
  if (countryCode.value && !visibleTags.value.includes(tag)) allTagsOpen.value = true
  selectedTags.value = [tag]
  await nextTick()
  window.scrollTo({ top: 0, behavior: "instant" })
}

const clearTags = () => {
  tagSearch.value = ''
  selectedTags.value = []
  approvedOnly.value = false
}

const applyRouteTag = (tag: string) => {
  if (props.onlyMyMetas) emit('show-all-owners')
  countryFilter.value = ''
  metaSearch.value = ''
  clearTags()
  selectedTags.value = [tag]
  if (import.meta.client) nextTick(() => window.scrollTo({ top: 0, behavior: 'instant' }))
}

watch(() => route.query.tag, (tag, previous) => {
  if (countryCode.value || route.path !== '/metas') return
  if (typeof tag === 'string' && tag.trim()) applyRouteTag(tag.trim())
  else if (previous) clearTags()
}, { immediate: true })

const handleMetaEdit = (meta: Meta) => {
  editingMeta.value = meta
  editOpen.value = true
}

const handleMetaUpdated = (updated: Meta) => {
  const idx = metas.value.findIndex(m => m.id === updated.id)
  if (idx !== -1) metas.value[idx] = updated
  toast.add({ title: 'Meta updated', color: 'neutral' })
}

const handleMetaDeleted = async () => {
  await refresh()
}

const handleMetaError = (message: string) => {
  toast.add({ title: 'Action unavailable', description: message, color: 'neutral' })
}

const handleMetaAdded = (meta: Meta) => {
  metas.value.unshift(meta)
}

</script>
<style scoped>
section > div[inert],
.tags-container > [inert] {
  filter: blur(4px);
  user-select: none;
}
.tag-index-anchor {
  position: sticky;
  top: calc(70px + 50px);
  height: 0;
  margin-block: 0;
  z-index: 1;
}
.tag-index {
  position: absolute;
  right: calc(50% - 47vw + var(--drawer-offset, 0px) / 2);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  max-height: 45vh;
  overflow-y: auto;
  padding-left: 40vw;
  pointer-events: none;
}
.tag-index-all { right: -49px; }
.tag-index a {
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 34px;
  min-height: 15px;
  pointer-events: auto;
}
.tag-index a span {
  position: absolute;
  right: 42px;
  width: max-content;
  pointer-events: none;
  visibility: hidden;
  background: white;
  color: black;
  padding-inline: 5px;
  font-size: 12px;
  line-height: 15px;
  max-width: calc(40vw - 8px);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tag-index a:is(:hover, :focus-visible) span { visibility: visible; }
.tag-index a::after { content: ''; position: absolute; right: 0; width: 14px; height: 3px; background: #ccc; }
.tag-index a:is(:hover, :focus-visible)::after { width: 24px; }
.tag-index a[aria-current="location"]::after { width: 32px; background: black; }
.tag-group { scroll-margin-top: 85px; }

.tag-strip {
  --tag-height: 32px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: thin;
}
.tag-row {
  display: flex;
  width: max-content;
  gap: 8px;
}
.country-tag, .tag-button { cursor: pointer; }
.tag-button {
  flex: none;
  height: var(--tag-height);
  padding: 0 12px;
  white-space: nowrap;
  font-size: 13px;
  cursor: pointer;
  color: black;
  border: 1px solid #ccc;
}
.tag-button:hover, .tag-button[aria-pressed="true"] { border-color: black; }
.tag-button[aria-pressed="true"] { background: black; color: white; }
.tag-button:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
@media (pointer: coarse), (max-width: 767px) {
  .tag-strip { --tag-height: 44px; }
}
</style>
