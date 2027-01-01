<template>
  <div class="country-list-drawer" @keydown.esc="closeCountryList(); toggleButtonRef?.focus()">
    <div ref="panelRef" class="country-list-panel" :class="{ open: isCountryListOpen, closed: !isCountryListOpen }"
      @click="handlePanelClick">
      <div v-if="isCountryListOpen" class="country-list-content" @click.stop>
        <div class="country-list-search">
          <label :for="searchInputId" class="sr-only">Search countries or continents</label>
          <div class="country-list-search-field">
            <svg viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" />
              <line x1="12.5" y1="12.5" x2="17" y2="17" stroke="currentColor" stroke-width="1.5"
                stroke-linecap="round" />
            </svg>
            <input ref="searchInputRef" :id="searchInputId" v-model="search" type="search" autocomplete="off" placeholder="Country or continent"
              class="country-list-search-input" />
          </div>
        </div>
        <ul class="country-list-items">
          <li v-for="country in filteredCountries" :key="country.code" class="country-list-item">
            <NuxtLink :to="`/country/${country.code.toLowerCase()}`" class="country-link p-4" @click="closeCountryList">
              <span class="country-continent">{{ country.continent }}</span>
              <div class="flex w-full">
                <span class="country-name pl-3">{{ country.name }}</span>
                <img :src="`https://flagsapi.com/${flagCode(country.code)}/flat/64.png`" style="height: 24px;"
                  alt="" class="country-flag" />
              </div>
            </NuxtLink>
          </li>
          <li v-if="filteredCountries.length === 0" class="country-list-empty">
            No matching countries.
          </li>
        </ul>
      </div>
    </div>
    <button ref="toggleButtonRef" type="button" class="country-list-toggle" :class="{ open: isCountryListOpen }"
      @click.stop="toggleCountryList" aria-label="Toggle country list" :aria-expanded="isCountryListOpen">
      <img :src="toggleIcon" alt="" class="country-list-toggle-icon" />
      <span class="drawer-label">Countries</span>
    </button>
  </div>
</template>
<script setup lang="ts">
import { flagCode, searchName } from '~/lib/destinations'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import toggleIcon from '../assets/icons/toggle.svg?url'
import { countries, type CountryEntry } from '~/data/countries'
import { useCountryListStore } from '~/stores/countryList'

const searchInputId = 'country-search'
const countryListStore = useCountryListStore()
const isCountryListOpen = computed(() => countryListStore.isCountryListOpen)
const search = ref('')
const panelRef = ref<HTMLElement | null>(null)
const toggleButtonRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)

const continents: Record<string, string> = { EU: 'Europe', AS: 'Asia', AF: 'Africa', NA: 'North America', SA: 'South America', OC: 'Oceania' }
const filteredCountries = computed<CountryEntry[]>(() => {
  const term = searchName(search.value.trim())
  if (!term) {
    return countries
  }
  return countries.filter((country) => searchName(country.name).includes(term) || country.continent?.toLowerCase().includes(term) || continents[country.continent]?.toLowerCase().includes(term))
})

const route = useRoute()
watch(() => route.path, () => countryListStore.setIsCountryListOpen(false))
watch(isCountryListOpen, (open) => {
  if (open) {
    // Opening the drawer on a phone must not summon the keyboard or shrink its viewport.
    if (typeof window !== 'undefined' && !window.matchMedia('(max-width: 900px), (pointer: coarse)').matches) {
      nextTick(() => searchInputRef.value?.focus({ preventScroll: true }))
    }
  } else {
    search.value = ''
  }
})

const handleDocumentPointerDown = (event: PointerEvent) => {
  if (!isCountryListOpen.value) return
  if (!(event.target instanceof Node)) return
  if (panelRef.value?.contains(event.target)) return
  if (toggleButtonRef.value?.contains(event.target)) return
  closeCountryList()
}

// Mobile browser chrome and the onscreen keyboard can obscure the layout viewport.
const syncDrawerViewport = () => {
  const viewport = window.visualViewport
  const bottom = viewport ? viewport.height + viewport.offsetTop : window.innerHeight
  panelRef.value?.style.setProperty('--country-list-visible-bottom', `${bottom}px`)
}

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown)
  syncDrawerViewport()
  window.addEventListener('resize', syncDrawerViewport)
  window.visualViewport?.addEventListener('resize', syncDrawerViewport)
  window.visualViewport?.addEventListener('scroll', syncDrawerViewport)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown)
  window.removeEventListener('resize', syncDrawerViewport)
  window.visualViewport?.removeEventListener('resize', syncDrawerViewport)
  window.visualViewport?.removeEventListener('scroll', syncDrawerViewport)
})

const toggleCountryList = () => countryListStore.toggle()
const closeCountryList = () => countryListStore.setIsCountryListOpen(false)
const handlePanelClick = () => {
  if (!isCountryListOpen.value) {
    toggleCountryList()
  }
}
</script>
<style scoped>
.country-list-drawer {
  position: fixed;
  top: 70px;
  left: 0;
  bottom: 0;
  z-index: 45;
  display: flex;
  align-items: stretch;
  pointer-events: none;
  --drawer-open-width: min(280px, calc(100vw - 46px));
  --drawer-closed-width: 0px;
}

.country-list-panel {
  pointer-events: all;
  width: var(--drawer-open-width);
  max-height: 100vh;
  background: rgba(7, 11, 18, 0.98);
  backdrop-filter: blur(18px);
  box-shadow: 6px 0 30px rgba(0, 0, 0, 0.45);
  transition: width 260ms ease, box-shadow 260ms ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.country-list-panel.closed {
  width: var(--drawer-closed-width);
}

.country-list-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background-color: white;
}

.country-list-search {
  flex-shrink: 0;
  padding: 1.25rem 1.5rem 0.75rem;
}

.country-list-search-field {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
  padding: 0.35rem 0rem;
  color: #656262;
}

.country-list-search-field svg {
  width: 18px;
  height: 18px;
  stroke: currentColor;
  opacity: 0.7;
}

.country-list-search-input {
  flex: 1;
  border: none;
  background: transparent;
  color: inherit;
  outline: none;
  font-size: 0.95rem;
}

.country-list-items {
  margin: 0;
  list-style: none;
  padding: 0 0 calc(1.5rem + env(safe-area-inset-bottom, 0px)) 0;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  touch-action: pan-y;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.country-list-item {
  flex-shrink: 0;
  width: 100%;
}

.country-link:hover {
  background-color: black !important;
  color: white;
}

.country-link {
  display: flex;
  justify-content: space-between;
  align-items: center;
  text-decoration: none;
  color: inherit;
  padding: 0.35rem 1.75rem;
  transition: background 200ms ease;
}

.country-link:hover {
  background: rgba(255, 255, 255, 0.08);
}

.country-link:hover {
  .country-continent {
    opacity: 0.8;
    color: white;

  }
}

.country-name {
  font-size: 0.95rem;
  font-weight: 500;
}

.country-continent {
  font-size: 0.75rem;
  color: black;
  opacity: 0.6;
}

.country-list-empty {
  margin: 0 1.5rem;
  font-size: 0.85rem;
  color: rgba(255, 255, 255, 0.6);
}

.country-list-toggle {
  pointer-events: all;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  left: 0;
  background: black;
  color: white;
  border: none;
  width: 58px;
  height: 111px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.3;
  transition: left 260ms ease, opacity 150ms ease;
}

.drawer-label { display: none; }
.country-list-toggle:is(:hover, :focus-visible, .open) { opacity: 1; }
.country-list-toggle:focus-visible { outline: 2px solid white; outline-offset: -4px; }

.country-list-toggle.open {
  left: calc(var(--drawer-open-width));
}

.country-list-toggle-icon {
  width: 18px;
  height: 32px;
  object-fit: contain;
  filter: brightness(0) invert(1);
  transition: transform 220ms ease;
}

@media (prefers-reduced-motion: reduce) {
  .country-list-toggle-icon { transition: none; }
}

.country-list-toggle.open .country-list-toggle-icon {
  transform: rotate(180deg);
}

.country-flag {
  position: relative;
  margin-left: 0.px;
  position: relative;
  margin-left: auto;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}
:global(.scoutr-app:has(.quiz-play) .country-list-drawer),
:global(.scoutr-app:has(.quiz-results) .country-list-drawer) { display: none; }
@media (max-width: 900px) {
  :global(.scoutr-app:not(:has(.home-page, .country-page)) .country-list-drawer) {
    position: relative;
    top: auto;
    height: 44px;
  }
  .country-list-panel {
    position: fixed;
    top: 70px;
    bottom: auto;
    left: 0;
    height: calc(100vh - 70px);
    height: max(0px, calc(min(100dvh, var(--country-list-visible-bottom, 100dvh)) - 70px));
  }
  /* Avoid Safari zooming into the search field when the keyboard opens. */
  .country-list-search-input { font-size: 16px; }
  .country-list-item a { min-height: 44px; }
  .country-list-toggle { height: 44px; width: 44px; opacity: 1; }
  .country-list-toggle:not(.open) {
    width: auto;
    padding: 0 16px;
    gap: 10px;
    font-size: 14px;
  }
  .country-list-toggle:not(.open) .drawer-label { display: inline; }
  .country-list-toggle-icon { width: 12px; height: 20px; }
}
</style>
