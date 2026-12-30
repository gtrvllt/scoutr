<template>
  <section v-if="validLocation" class="meta-location-view space-y-2" aria-label="Where the meta can be found">
    <h3 class="font-semibold text-sm uppercase tracking-wide">Where to find it</h3>
    <p v-if="loading" class="text-xs text-neutral-500" role="status">Loading map…</p>
    <MetaLocationMap v-else-if="countryData && locationValidInCountry" :country-code="validLocation.countryCode" :data="countryData" :location="validLocation" />
    <p v-else class="text-xs text-neutral-500">Map unavailable for this location.</p>
    <p v-if="validLocation.point" class="text-xs text-neutral-600">{{ validLocation.point.coordinates[1].toFixed(5) }}, {{ validLocation.point.coordinates[0].toFixed(5) }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { loadMetaCountryData, locationInCountry, parseMetaLocation, type CountryMapData } from '~/lib/metaLocation'
const props = defineProps<{ countryCode?: string | null; location?: unknown }>()
const validLocation = computed(() => parseMetaLocation(props.location, props.countryCode))
const countryData = shallowRef<CountryMapData>()
const loading = ref(false)
const locationValidInCountry = computed(() => !!validLocation.value && !!countryData.value && locationInCountry(validLocation.value, countryData.value))
let loadId = 0
async function loadCountry() {
  const id = ++loadId
  countryData.value = undefined
  if (!validLocation.value) return
  loading.value = true
  try {
    const data = await loadMetaCountryData(validLocation.value.countryCode)
    if (id === loadId) countryData.value = data
  } catch { /* The detail remains usable even with a missing map. */ }
  finally { if (id === loadId) loading.value = false }
}
onMounted(() => { void loadCountry() })
watch(() => validLocation.value?.countryCode, () => { if (import.meta.client) void loadCountry() })
</script>
