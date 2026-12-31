<template>
  <section class="country-page pb-16" :class="{ 'drawer-open': drawer.isCountryListOpen, 'header-leaving': headerLeaving || pastHero }">
    <div v-if="pending" class="text-sm text-neutral-500">Loading country…</div>
    <p v-else-if="error" class="text-sm text-black">{{ error.statusMessage || error.message }}</p>
    <div v-else-if="country" class="isolate">
      <div ref="hero" :inert="metaList?.creating" :class="{ 'blur-[4px]': metaList?.creating }"><CountryHeader :country="country" /></div>
      <div class="country-content country-width">
        <svg v-if="outline" aria-hidden="true" class="watermark" :class="{ 'watermark-fr': normalizedCode === 'FR' }" viewBox="0 0 500 500" fill="none">
          <path :d="outline" stroke="currentColor" stroke-width="3" stroke-linejoin="round" />
        </svg>
        <MetaList ref="metaList" :country="{ code: country.code, name: country.name }" />
      </div>
    </div>
    <p v-else class="text-sm text-neutral-500">Country not found.</p>
  </section>
</template>

<script setup lang="ts">
import { destinations } from '~/lib/destinations'
import outlines from '~/data/countryOutlines.json'
import { useCountryListStore } from '~/stores/countryList'
import CountryHeader from '@/components/country/CountryHeader.vue'
import MetaList from '@/components/meta/MetaList.vue'
import { useSupabaseClient } from '~/lib/supabase.client'
import { createError, useAsyncData, useRoute, useRouter } from '#imports'
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'

const drawer = useCountryListStore()
const route = useRoute()
const supabase = useSupabaseClient()

const headerLeaving = ref(false)
const metaList = useTemplateRef<InstanceType<typeof MetaList>>('metaList')
const hero = useTemplateRef<HTMLElement>('hero')
const pastHero = ref(false)
watch(hero, (element, _, onCleanup) => {
  pastHero.value = false
  if (!element) return
  // Keep the transparent header only while the photo covers its full height.
  const observer = new IntersectionObserver(([entry]) => {
    if (entry) pastHero.value = !entry.isIntersecting
  }, { rootMargin: '-70px 0px 0px' })
  observer.observe(element)
  onCleanup(() => observer.disconnect())
})
const router = useRouter()

// Fade the header to white while the country photo is still behind it.
onBeforeRouteLeave(async (to) => {
  if (to.path.startsWith('/country/') || !import.meta.client) return
  const header = document.querySelector<HTMLElement>('.scoutr-app .app-bar')
  if (!header || header.getBoundingClientRect().bottom <= 0 || header.classList.contains('menu-visible')) return

  headerLeaving.value = true
  await nextTick()
  const transitions = header.getAnimations().filter(animation =>
    'transitionProperty' in animation && animation.transitionProperty === 'background-color'
  )
  await Promise.allSettled(transitions.map(animation => animation.finished))
})
onBeforeRouteUpdate(() => { headerLeaving.value = false })
const removeAfterEach = router.afterEach((_to, _from, failure) => {
  if (failure) headerLeaving.value = false
})
onScopeDispose(removeAfterEach)

const codeParam = computed(() => String(route.params.code || ''))
const normalizedCode = computed(() => codeParam.value.toUpperCase())

const outline = computed(() => (outlines as Record<string, string>)[normalizedCode.value])

const { data: country, pending, error } = await useAsyncData(
  () => `country-${normalizedCode.value}`,
  async () => {
    if (!normalizedCode.value) {
      throw createError({ statusCode: 404, statusMessage: 'Country not found' })
    }
    const entry = destinations.get(normalizedCode.value)
    if (entry?.parentCode) return { ...entry, isCovered: entry.covered }
    const query = supabase
      .from('countries')
      .select('code,name,continent,isCovered,capital,language:mainLanguage')
      .eq('code', normalizedCode.value)

    // The Azores and Madeira also use PT in the countries table.
    if (normalizedCode.value === 'PT') query.eq('name', 'Portugal')
    const { data, error } = await query.single()

    if (error || !data) {
      throw createError({ statusCode: 404, statusMessage: 'Country not found' })
    }

    return data
  },
  { watch: [normalizedCode] }
)
</script>
<style scoped>
.country-page {
  --column: min(64%, 1100px);
  min-height: calc(100dvh - 70px);
  background: #fbfefe;
  transition: padding-left 260ms ease;
  color: black;
}
.country-page :deep(.country-width) {
  width: var(--column);
  margin-inline: auto;
}
.country-content {
  min-height: 55vh;
  position: relative;
  isolation: isolate;
  padding-top: clamp(24px, 3.5vw, 56px);
}
.watermark {
  position: absolute;
  z-index: -1;
  top: clamp(24px, 3.5vw, 56px);
  left: 50%;
  transform: translateX(-50%);
  width: 52%;
  color: #000;
  opacity: .045;
  pointer-events: none;
  user-select: none;
}
.watermark-fr { opacity: .3; }
.watermark-fr path {
  fill: currentColor;
  fill-opacity: .2;
  stroke-width: 1.5px;
  vector-effect: non-scaling-stroke;
}
.country-content :deep(.meta-map) { display: none; }
.country-content :deep(.meta-card) {
  background: transparent;
  gap: clamp(16px, 3vw, 46px);
}
.country-content :deep(.add-meta-fields) { background-color: transparent; }
.country-content :deep(.add-meta-fields :is(input[type="text"], textarea)) {
  border: 1px solid black;
}
.country-content :deep(.add-meta-fields .tag-select) { padding-inline: 0; }
.country-content :deep(.meta-name-tags :is(input, .selected-meta-tag)) {
  box-sizing: border-box;
  height: max(40px, 2.5rem);
  min-width: 0;
}
.country-content :deep(.add-meta-fields :is(input[type="text"], textarea):focus-visible) {
  outline: none;
  background-color: #f5f5f5;
}
.country-content :deep(.add-meta-open:is(:hover, :focus-within)),
.country-content :deep(.meta-card:is(:hover, :focus-within)),
.country-content :deep(input[type="search"]:is(:hover, :focus)),
.country-content :deep(.country-tag:not([aria-pressed="true"]):is(:hover, :focus-visible)),
.country-content :deep(.add-meta-button:is(:hover, :focus-visible)) {
  background-color: rgb(255 255 255 / 10%);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
}
.country-content :deep(.add-meta-button:is(:hover, :focus-visible)),
.country-content :deep(.add-meta-button:hover svg) {
  color: black;
}
.country-content :deep(.image-frame) {
  flex: 0 0 37%;
  min-width: 0;
  height: auto;
  aspect-ratio: 1.6;
  align-self: stretch;
}
.country-content :deep(.meta-content) {
  min-width: 0;
  padding: 0;
  gap: 10px;
  overflow-wrap: anywhere;
}
.country-content :deep(.meta-content p) { color: black; line-height: 1.35; }
@media (max-width: 1000px) {
  .country-page { --column: 84%; }
}
@media (max-width: 850px) {
  /* Keep the fixed 58px country toggle clear of the controls. */
  .country-page :deep(.country-width) {
    width: calc(100% - 84px);
    margin-inline: 68px 16px;
  }
}
@media (max-width: 640px) {
  .country-content :deep(.meta-content) { padding-top: 14px; }
  .country-content :deep(.meta-card) { flex-direction: column; gap: 0; }
  .country-content :deep(.image-frame) { width: 100%; flex: auto; }
}
.country-content :deep(.add-meta-block) { border-width: 1px; }
@media (min-width: 1024px) {
  .country-content :deep(.media-panel) { flex: 0 0 37%; min-width: 0; }
}
.country-content :deep(.meta-content > div:first-child) {
  flex-direction: row;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
}
.country-content :deep(.meta-content h3) { overflow-wrap: anywhere; }
.country-content :deep(.meta-content > div:first-child > div:first-child) { min-width: 0; }
@media (min-width: 1024px) {
  .drawer-open { --drawer-offset: 280px; padding-left: var(--drawer-offset); --column: 78%; }
  /* Keep the panorama behind the logo while the content moves with the drawer. */
  .country-page :deep(.country-hero) {
    margin-left: calc(-1 * var(--drawer-offset, 0px));
    padding-left: var(--drawer-offset, 0px);
    transition: margin-left 260ms ease, padding-left 260ms ease;
  }
}
</style>

<style>
/* These layout siblings are outside the routed component. */
.scoutr-app:has(.country-page) .country-list-panel { box-shadow: none; background: white; }
.scoutr-app:has(.country-page) .app-bar {
  border-bottom-color: rgb(229 231 235 / 50%);
  padding-inline: 2.8%;
  font-size: clamp(14px, 1.45vw, 22px);
}
.scoutr-app:has(.country-page) .scoutr-logo { margin-left: 0; }
.scoutr-app:has(.country-page) .main-actions { gap: 5vw; }
.scoutr-app:has(.country-page) .user-menu button:not(:hover, :focus-visible) { color: inherit; }
.scoutr-app:has(.country-page:not(.header-leaving) .country-hero) .app-bar:not(.menu-visible) {
  --header-hover-bg: white;
  --header-hover-text: black;
  background-color: rgb(0 0 0 / 15%) !important;
  color: white;
}
.scoutr-app:has(.country-page:not(.header-leaving) .country-hero) .app-bar:not(.menu-visible) img { filter: brightness(0) invert(1); }
@media (max-width: 760px) {
  .scoutr-app:has(.country-page) .app-bar { font-size: 13px; }
  .scoutr-app:has(.country-page) .main-actions { gap: 0; }
  .scoutr-app:has(.country-page) .main-actions a { padding-inline: 6px; }
  .scoutr-app:has(.country-page) .scoutr-logo img { width: 24vw; }
}
</style>
