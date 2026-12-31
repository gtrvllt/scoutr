<template>
  <div class="all-metas-page">

    <!-- Titre + bouton toggle -->
    <div class="flex items-center justify-between flex-wrap gap-3 mb-6">
      <h1 :class="{ 'creation-background': showForm }" class="text-3xl font-bold" aria-live="polite">
        {{ resultCount }} {{ resultCount === 1 ? 'meta' : 'metas' }}
      </h1>
      <div class="flex items-center justify-between gap-3 max-sm:w-full">
        <label v-if="auth.isLogged" :inert="showForm" :class="{ 'creation-background': showForm }" class="flex min-h-11 items-center gap-2 text-sm font-medium cursor-pointer select-none">
          <input type="checkbox" v-model="onlyMyMetas" class="size-5 cursor-pointer accent-black" />
          <span>My metas only</span>
        </label>
        <button v-else type="button" class="min-h-11 text-left text-sm cursor-pointer hover:underline" @click="auth.isLoginOpen = true">
          My metas only <small class="block">Sign in to filter</small>
        </button>
        <button ref="newMetaButton" class="new-meta-btn" :aria-expanded="showForm" @click="toggleForm">
        <span v-if="!showForm">New Meta <span class="text-xl leading-none">+</span></span>
        <span v-else class="flex items-center gap-2">Close <UIcon name="i-lucide-chevron-up" class="size-4" /></span>
      </button>
      </div>
    </div>

    <!-- Formulaire -->
    <Transition
      @enter="onEnter"
      @after-enter="onAfterEnter"
      @leave="onLeave"
    >
      <div v-if="showForm" ref="creationWrapper" class="add-meta-wrapper">

        <!-- Sélecteur de pays -->
        <div class="relative mb-6 max-w-sm">
          <label class="block text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-2" for="country-search-meta">Country</label>
          <div class="relative">
            <input
              id="country-search-meta" v-model="countrySearch"
              @keydown.esc="selectorOpen = false"
              @keydown.enter.prevent="selectorOpen && filteredCountries[0] && selectCountry(filteredCountries[0])"
              type="text"
              placeholder="Search countries"
              class="w-full border-2 border-black px-4 py-2 text-sm focus:outline-none bg-white"
              :class="selectedCountry ? 'pl-8 pr-10' : 'pr-10'"
              @focus="selectorOpen = true"
              @blur="selectorOpen = false"
              @click="selectorOpen = true"
              @input="selectedCountry = null; selectorOpen = true"
            />
            <div v-if="selectedCountry" class="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <span class="text-lg pointer-events-none">{{ countryFlag(selectedCountry.code) }}</span>
            </div>
            <button v-if="selectedCountry" type="button" class="absolute left-3 top-1/2 -translate-y-1/2 text-black text-3xl leading-none" aria-label="Clear country" @pointerdown.prevent @click="clearCountry">&times;</button>
            <span v-else-if="!countrySearch" class="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none text-xs">▾</span>
          </div>
          <ul v-if="selectorOpen && filteredCountries.length"
            class="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto border-2 border-black bg-white text-sm">
            <li v-for="c in filteredCountries" :key="c.code"
              class="cursor-pointer px-4 py-2 hover:bg-neutral-100 flex items-center justify-between"
              @pointerdown.prevent="selectCountry(c)">
              <span>{{ c.name }}</span>
              <span class="text-base">{{ countryFlag(c.code) }}</span>
            </li>
          </ul>
        </div>

        <div class="border-t border-neutral-200 mb-6" />
        <div class="relative mb-6">
          <AddMeta ref="creationForm" :inert="!selectedCountry" :country="selectedCountry" :open="true" :hide-close="true" :no-padding="true" @meta-added="onMetaAdded" />
          <Transition name="fade-overlay">
            <div v-if="!selectedCountry" class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="absolute inset-0 backdrop-blur-sm bg-white/40" />
              <span class="relative z-10 text-sm font-semibold uppercase tracking-widest text-neutral-500">Select a country first</span>
            </div>
          </Transition>
        </div>
      </div>
    </Transition>

    <MetaList ref="list" :inert="showForm" :class="{ 'creation-background': showForm }" @result-count="resultCount = $event" :country="{ code: null }" :only-my-metas="onlyMyMetas"
      @show-all-owners="onlyMyMetas = false" />

  </div>
</template>

<script setup lang="ts">
import { destinationFlag as countryFlag, destinations, searchName } from '~/lib/destinations'
import { computed, onMounted, ref } from 'vue'
import { useSupabaseClient } from '~/lib/supabase.client'
import AddMeta from '@/components/meta/AddMeta.vue'
import MetaList from '@/components/meta/MetaList.vue'

import { useAuthStore } from '~/stores/auth'

const auth = useAuthStore()
const resultCount = ref(0)
const list = ref<InstanceType<typeof MetaList> | null>(null)
function toggleForm() {
  if (!auth.isLogged) auth.isLoginOpen = true
  else if (!creationForm.value?.submitting) showForm.value = !showForm.value
}
watch(() => auth.isLogged, logged => {
  if (!logged) {
    showForm.value = false
    onlyMyMetas.value = false
  }
})
const supabase = useSupabaseClient()

const showForm = ref(false)
const creationWrapper = ref<HTMLElement | null>(null)
const newMetaButton = ref<HTMLButtonElement | null>(null)
const creationForm = ref<InstanceType<typeof AddMeta> | null>(null)
useMetaCreationDismissal(
  () => showForm.value && !creationForm.value?.submitting,
  () => [creationWrapper.value, newMetaButton.value],
  () => { showForm.value = false; selectorOpen.value = false },
)
const route = useRoute()
const router = useRouter()
const onlyMyMetas = computed({
  get: () => auth.isLogged && route.query.mine === '1',
  set(enabled: boolean) {
    void router.replace({ query: { ...route.query, mine: enabled ? '1' : undefined } })
  },
})
watch(onlyMyMetas, enabled => {
  if (enabled) showForm.value = false
})
const countrySearch = ref('')
const selectorOpen = ref(false)
const selectedCountry = ref<{ code: string; name: string } | null>(null)
const allCountries = ref<{ code: string; name: string }[]>([])

onMounted(async () => {
  const { data } = await supabase
    .from('countries')
    .select('code,name')
    .order('name')
  const options = new Map((data ?? []).map(row => [row.code, row] as const))
  for (const entry of destinations.values()) options.set(entry.code, entry)
  allCountries.value = [...options.values()].sort((a, b) => a.name.localeCompare(b.name))
})

const filteredCountries = computed(() => {
  const q = searchName(countrySearch.value.trim())
  return q ? allCountries.value.filter(c => searchName(c.name).includes(q)) : allCountries.value
})

const selectCountry = (c: { code: string; name: string }) => {
  selectedCountry.value = { code: c.code, name: c.name }
  countrySearch.value = c.name
  selectorOpen.value = false
}

const clearCountry = () => {
  selectedCountry.value = null
  countrySearch.value = ''
  selectorOpen.value = true
}

const onMetaAdded = () => {
  list.value?.refresh()
  showForm.value = false
  selectedCountry.value = null
  countrySearch.value = ''
}

const onEnter = (el: Element) => {
  const e = el as HTMLElement
  e.style.overflow = 'hidden'
  e.style.height = '0'
  e.style.opacity = '0'
  requestAnimationFrame(() => {
    e.style.transition = 'height 0.35s ease, opacity 0.3s ease'
    e.style.height = e.scrollHeight + 'px'
    e.style.opacity = '1'
  })
}

const onAfterEnter = (el: Element) => {
  const e = el as HTMLElement
  e.style.height = ''
  e.style.overflow = ''
  e.style.transition = ''
}

const onLeave = (el: Element) => {
  const e = el as HTMLElement
  e.style.overflow = 'hidden'
  e.style.height = e.scrollHeight + 'px'
  e.style.opacity = '1'
  requestAnimationFrame(() => {
    e.style.transition = 'height 0.35s ease, opacity 0.25s ease'
    e.style.height = '0'
    e.style.opacity = '0'
  })
}
</script>

<style scoped>
.all-metas-page {
  padding: 2rem max(4vw, 64px);
}
@media (max-width: 760px) {
  .all-metas-page { padding: 1rem; }
  .all-metas-page :deep(.meta-card) { flex-direction: column; }
  .all-metas-page :deep(.image-frame) { width: 100%; min-width: 0; height: auto; aspect-ratio: 1.65; }
  .all-metas-page :deep(.meta-content) { padding: 14px 0; overflow-wrap: anywhere; }
  .all-metas-page :deep(.tag-button) { width: auto; max-width: 100%; padding-inline: 12px; }
  .all-metas-page :deep(.meta-map) { display: none; }
}

.creation-background {
  filter: blur(4px);
  user-select: none;
}

.new-meta-btn {
  background: black;
  color: white;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 2px solid black;
  padding: 12px 24px;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
}
.new-meta-btn:hover {
  background: #262626;
}

.fade-overlay-enter-active,
.fade-overlay-leave-active {
  transition: opacity 0.2s ease;
}
.fade-overlay-enter-from,
.fade-overlay-leave-to {
  opacity: 0;
}
</style>
