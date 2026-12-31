<template>
  <header class="country-hero relative isolate flex items-end overflow-hidden bg-neutral-800 text-white">
    <img v-if="failedHero !== heroImage" :key="heroImage" :src="heroImage" alt=""
      class="absolute inset-0 -z-20 h-full w-full object-cover" @error="failedHero = heroImage" />
    <div class="country-width flex items-end justify-between gap-5 py-7">
      <div class="min-w-0 wrap-anywhere font-semibold leading-relaxed text-base sm:text-xl">
        <h1 class="country-name text-2xl sm:text-3xl font-bold mb-1 wrap-anywhere">{{ country.name }}</h1>
        <NuxtLink v-if="entry?.parentCode" class="text-sm underline underline-offset-4" :to="`/country/${entry.parentCode}`">
          {{ destinations.get(entry.parentCode)?.name }} ↗
        </NuxtLink>
        <p v-if="country.capital">Capital // {{ country.capital }}</p>
        <p v-if="country.language">Language // {{ country.language }}</p>
        <p>Code // {{ country.code }}</p>
      </div>
      <CountryFlag :code="flagCode(country.code)" class="w-16 shrink-0 text-5xl leading-none" />
    </div>
    <a v-if="(entry?.credit || entry?.unsplashId) && !props.country.heroImage && failedHero !== heroImage"
      :href="`/terms-of-use#country-${country.code}`" target="_blank" rel="noopener"
      :aria-label="`Photo credits for ${country.name} (opens in a new tab)`" title="Photo credits"
      class="absolute bottom-0 right-0 grid size-11 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2">
      <UIcon name="i-lucide-info" aria-hidden="true" class="size-4 drop-shadow-[0_1px_2px_black]" />
    </a>
  </header>
</template>

<script setup lang="ts">
import { destinations, flagCode } from '~/lib/destinations'
import CountryFlag from './CountryFlag.vue'
import { countries } from '~/data/countries'

interface CountryHeaderProps {
  name: string
  code: string
  continent?: string | null
  capital?: string | null
  language?: string | null
  isCovered?: boolean | null
  heroImage?: string | null
}

const props = defineProps<{ country: CountryHeaderProps }>()

const country = computed(() => ({
  ...props.country,
  code: props.country.code?.toUpperCase?.() ?? props.country.code,
}))

const defaultHero =
  'https://images.unsplash.com/photo-1505764706515-aa95265c5abc?auto=format&fit=crop&w=1400&q=80'

const entry = computed(() => countries.find(c => c.code === country.value.code))
const heroImage = computed(() => props.country.heroImage || entry.value?.imageUrl || defaultHero)

const failedHero = ref('')
</script>

<style scoped>
.country-hero {
  margin-top: -70px;
  padding-top: 70px;
  min-height: clamp(275px, 28vw, 480px);
  text-shadow: 0 1px 5px #0008;
}
.country-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, #0007, transparent 42%, #0008), linear-gradient(90deg, #0005, transparent);
}
</style>
