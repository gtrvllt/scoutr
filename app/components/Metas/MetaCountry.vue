<template>
    <span class="flex items-center gap-2 text-xs text-slate-600">
        <span aria-hidden="true" class="country-mark text-sm font-bold text-black">
            <span class="country-slashes">///</span>
            <img class="country-arrow" :src="arrowIcon" alt="" />
        </span>
        <span class="country-name text-[10px] uppercase tracking-[0.3em]">{{ name }}</span>
    </span>
</template>

<script setup lang="ts">
import { destinations } from '~/lib/destinations'
import arrowIcon from '~/assets/icons/arrowTopLeft.svg'
const props = defineProps<{ code: string }>()
const code = computed(() => props.code.trim().toUpperCase())
const name = computed(() => destinations.get(code.value)?.name ?? (/^[A-Z]{2}$/.test(code.value) && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code.value) || code.value
    : code.value))
</script>

<style scoped>
.country-mark { display: grid; place-items: center; }
.country-slashes, .country-arrow { grid-area: 1 / 1; }
.country-arrow { width: 14px; height: 14px; opacity: 0; }
:global(.meta-country-link:hover .country-slashes),
:global(.meta-country-link:focus-visible .country-slashes) { opacity: 0; }
:global(.meta-country-link:hover .country-arrow),
:global(.meta-country-link:focus-visible .country-arrow) { opacity: 1; }
:global(.meta-country-link:hover .country-name),
:global(.meta-country-link:focus-visible .country-name) { font-weight: 700; }
</style>
