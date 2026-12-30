<template>
  <section class="meta-location-picker min-w-0 border border-neutral-200 p-3 space-y-2" aria-label="Meta location">
    <p class="text-sm font-semibold">Location <span class="font-normal text-neutral-500">(optional)</span></p>
    <div class="flex min-h-11 flex-wrap gap-2 items-center justify-between">
      <p class="text-xs text-neutral-600">{{ locationSummary }}</p>
      <button type="button" class="min-h-11 px-3 py-2 border border-black text-xs font-medium hover:bg-black hover:text-white cursor-pointer disabled:opacity-40"
        :disabled="!countryCode" :aria-expanded="open" @click="toggleOpen">{{ open ? 'Hide map' : current ? 'Edit location' : 'Add location' }}</button>
    </div>
    <div v-if="open" class="space-y-3">
      <p v-if="loading" class="text-xs text-neutral-600" role="status">Loading country map…</p>
      <p v-else-if="loadError" class="text-xs text-neutral-600" role="alert">{{ loadError }}</p>
      <template v-else-if="countryData && countryCode">
        <div v-if="showTools" class="flex flex-wrap gap-2" role="group" aria-label="Location type">
          <button type="button" class="location-mode" :class="{ selected: mode === 'area' }" :aria-pressed="mode === 'area'" @click="switchMode('area')">Draw an area</button>
          <button type="button" class="location-mode" :class="{ selected: mode === 'point' }" :aria-pressed="mode === 'point'" @click="switchMode('point')">Point or circle</button>
          <button type="button" class="location-mode" :class="{ selected: mode === 'pencil' }" :aria-pressed="mode === 'pencil'" @click="switchMode('pencil')">Pencil</button>
        </div>
        <p class="text-xs leading-relaxed text-neutral-600">
          {{ mode === 'pencil' ? 'Drag to draw a line. Release to finish. Use Undo to remove the last line.' : mode === 'area' ? 'Click 3 or more points inside the country to outline where this clue can be found. Drag to move the map.' : 'Click the map or enter decimal coordinates below. Drag to move the map.' }}
        </p>
        <p v-if="showTools && (current || draft.length)" class="text-xs font-medium">
          Switching tools clears the current location.
        </p>
        <MetaLocationMap :country-code="countryCode.toUpperCase()" :data="countryData" :location="current" :draft="mode === 'area' ? draft : []"
          editable :pencil="mode === 'pencil'" @draw="addLine" @choose="choosePosition" @outside="locationError = 'Choose a location inside the selected country.'" />
        <template v-if="mode === 'area'">
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs text-neutral-500">{{ draft.length }} {{ draft.length === 1 ? 'point' : 'points' }}</span>
            <button type="button" class="location-secondary" :disabled="!draft.length" @click="undoPoint">Undo</button>
            <button type="button" class="location-secondary" :disabled="!draft.length" @click="discardDraft">Cancel drawing</button>
            <button type="button" class="location-primary" :disabled="draft.length < 3" @click="finishArea">Save area</button>
            <button v-if="current?.area" type="button" class="location-secondary" @click="removePart('area')">Remove area</button>
          </div>
          <p v-if="draft.length" class="text-xs text-neutral-600">Save the area before saving the meta.</p>
          <details class="text-xs text-neutral-600">
            <summary class="cursor-pointer">Enter an area vertex by coordinates</summary>
            <div class="grid grid-cols-2 gap-2 mt-2">
              <label>Latitude <input v-model="areaLat" type="text" inputmode="decimal" class="location-coordinate" @keydown.enter.prevent aria-label="Area vertex latitude" /></label>
              <label>Longitude <input v-model="areaLng" type="text" inputmode="decimal" class="location-coordinate" @keydown.enter.prevent aria-label="Area vertex longitude" /></label>
            </div>
            <button type="button" class="location-secondary mt-2" @click="submitAreaCoordinates">Add vertex</button>
          </details>
        </template>
        <div v-else-if="mode === 'pencil'" class="flex flex-wrap items-center gap-2">
          <span class="text-xs">{{ current?.lines?.length ?? 0 }}/{{ MAX_LINES }} lines</span>
          <button type="button" class="location-secondary" :disabled="!current?.lines?.length" @click="undoLine">Undo last line</button>
        </div>
        <template v-else>
          <label v-if="current?.point" class="block text-sm font-medium">
            <span class="flex justify-between">Radius <span>{{ radiusKm ? radiusKm + ' km' : 'Precise point' }}</span></span>
            <input v-model.number="radiusPosition" type="range" min="0" max="1000" step="1"
              @keydown.left.prevent="adjustRadius(-1)" @keydown.down.prevent="adjustRadius(-1)"
              @keydown.right.prevent="adjustRadius(1)" @keydown.up.prevent="adjustRadius(1)"
              aria-label="Radius" :aria-valuetext="radiusKm ? radiusKm + ' km' : 'Precise point'"
              class="block w-full h-11 accent-black cursor-pointer" />
          </label>
          <div class="grid grid-cols-2 gap-2 text-xs text-neutral-600">
            <label>Latitude <input v-model="latitude" type="text" inputmode="decimal" class="location-coordinate" @keydown.enter.prevent aria-label="Meta latitude" /></label>
            <label>Longitude <input v-model="longitude" type="text" inputmode="decimal" class="location-coordinate" @keydown.enter.prevent aria-label="Meta longitude" /></label>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="location-primary" @click="submitCoordinates">Set point</button>
            <button v-if="current?.point" type="button" class="location-secondary" @click="removePart('point')">Remove point</button>
          </div>
        </template>
        <p v-if="locationError" role="alert" class="text-xs font-medium text-neutral-800">{{ locationError }}</p>
        <p class="text-[11px] leading-relaxed text-neutral-500">The map uses simplified country boundaries and reference cities (Natural Earth), not street-level navigation. Boundaries are approximate (3 km tolerance); only the part of an area inside the outline is highlighted.</p>
      </template>
    </div>
    <button v-if="current" type="button" @click="clearLocation" class="text-xs underline text-neutral-600 cursor-pointer">Clear location</button>
  </section>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { MAX_LINES, MAX_AREA_VERTICES, MAX_RADIUS_KM, isGeoPosition, loadMetaCountryData, locationCountryCode, makeMetaArea, parseMetaLocation, pointInCountry, roundPosition, type CountryMapData, type GeoPosition, type MetaLocation } from '~/lib/metaLocation'

const props = defineProps<{ countryCode?: string | null; modelValue?: MetaLocation | null }>()
const emit = defineEmits<{ 'update:modelValue': [location: MetaLocation | null]; 'update:pending': [pending: boolean] }>()
const current = computed(() => parseMetaLocation(props.modelValue, props.countryCode))
const open = ref(false)
const radiusKm = computed({
  get: () => current.value?.point?.radiusKm ?? 0,
  set(value: number) {
    const location = current.value
    if (!location?.point) return
    const point = { ...location.point }
    if (value) point.radiusKm = value
    else delete point.radiusKm
    emit('update:modelValue', { countryCode: location.countryCode, point })
  },
})
// Cubic travel gives small radii more space while keeping every kilometre reachable.
const radiusPosition = computed({
  get: () => Math.round(1000 * (Math.cbrt(1 + 63 * radiusKm.value / MAX_RADIUS_KM) - 1) / 3),
  set(position: number) {
    const km = Math.round(MAX_RADIUS_KM * ((1 + 3 * position / 1000) ** 3 - 1) / 63)
    if (km !== radiusKm.value) radiusKm.value = km
  },
})
function adjustRadius(delta: number) {
  radiusKm.value = Math.max(0, Math.min(MAX_RADIUS_KM, radiusKm.value + delta))
}
type Mode = 'area' | 'point' | 'pencil'
const auth = useAuthStore()
const wide = ref(false)
const showTools = computed(() => wide.value || auth.mobileAdvancedTools)
const preferredMode = ref<Mode>(current.value?.point ? 'point' : current.value?.lines ? 'pencil' : 'area')
const mode = computed(() => showTools.value ? preferredMode.value : 'area')
let media: MediaQueryList | undefined
function syncWidth() {
  wide.value = !!media?.matches
}
onMounted(() => {
  media = window.matchMedia('(min-width: 768px)')
  syncWidth()
  media.addEventListener('change', syncWidth)
})
onBeforeUnmount(() => media?.removeEventListener('change', syncWidth))
const countryData = shallowRef<CountryMapData>()
const loading = ref(false)
const loadError = ref('')
const locationError = ref('')
const draft = ref<GeoPosition[]>([])
watch(() => draft.value.length > 0, pending => emit('update:pending', pending), { immediate: true })
onBeforeUnmount(() => emit('update:pending', false))
const latitude = ref<number | string>('')
const longitude = ref<number | string>('')
const areaLat = ref<number | string>('')
const areaLng = ref<number | string>('')
const locationSummary = computed(() => {
  const parts = []
  if (current.value?.area) parts.push('Area')
  if (current.value?.point) parts.push(radiusKm.value ? 'Circle' : 'Precise point')
  if (current.value?.lines) parts.push('Freehand')
  return parts.length ? parts.join(' · ') : 'No regional location specified'
})

let loadId = 0
async function loadCountry() {
  if (!open.value) return
  const id = ++loadId
  countryData.value = undefined
  loadError.value = ''
  loading.value = true
  try {
    const country = props.countryCode && await loadMetaCountryData(props.countryCode)
    if (id !== loadId) return
    if (!country) loadError.value = 'No map is available for this country.'
    else countryData.value = country
  } catch {
    if (id === loadId) loadError.value = 'Could not load the map. Close and reopen it to try again.'
  } finally { if (id === loadId) loading.value = false }
}
async function toggleOpen() { open.value = !open.value; if (open.value) await loadCountry() }
watch(() => props.countryCode, (country, oldCountry) => {
  if (locationCountryCode(country) === locationCountryCode(oldCountry)) return
  discardDraft()
  countryData.value = undefined
  if (props.modelValue && !current.value) emit('update:modelValue', null)
  if (open.value) void loadCountry()
})
watch(() => current.value?.point?.coordinates.join(','), () => {
  const point = current.value?.point
  latitude.value = point?.coordinates[1] ?? ''
  longitude.value = point?.coordinates[0] ?? ''
}, { immediate: true })

function switchMode(value: Mode) {
  if (preferredMode.value === value) return
  clearLocation()
  preferredMode.value = value
}
function addLine(line: GeoPosition[]) {
  const countryCode = locationCountryCode(props.countryCode)
  if (!countryCode || mode.value !== 'pencil') return
  const lines = current.value?.lines ?? []
  if (lines.length >= MAX_LINES) {
    locationError.value = 'Line limit reached. Undo a line before drawing another.'
    return
  }
  locationError.value = ''
  emit('update:modelValue', { countryCode, lines: [...lines, line] })
}
function undoLine() {
  if (!current.value?.lines) return
  const { lines, ...rest } = current.value
  emit('update:modelValue', lines.length === 1 ? parseMetaLocation(rest) : { ...rest, lines: lines.slice(0, -1) })
  locationError.value = ''
}
function choosePosition(position: GeoPosition) {
  const code = locationCountryCode(props.countryCode)
  if (!code || !countryData.value || !pointInCountry(position, countryData.value)) {
    locationError.value = 'Choose a location inside the selected country.'; return
  }
  locationError.value = ''
  if (mode.value === 'point') {
    emit('update:modelValue', { countryCode: code, point: { ...current.value?.point, type: 'Point', coordinates: roundPosition(position) } })
  } else {
    if (draft.value.length >= MAX_AREA_VERTICES) { locationError.value = `A region can contain at most ${MAX_AREA_VERTICES} points.`; return }
    const rounded = roundPosition(position)
    if (draft.value.some(p => p[0] === rounded[0] && p[1] === rounded[1])) { locationError.value = 'This point is already in your outline.'; return }
    if (!draft.value.length && (current.value?.point || current.value?.lines)) emit('update:modelValue', null)
    preferredMode.value = 'area'
    draft.value = [...draft.value, rounded]
  }
}
function undoPoint() { draft.value = draft.value.slice(0, -1); locationError.value = '' }
function discardDraft() {
  draft.value = []
  areaLat.value = ''
  areaLng.value = ''
  locationError.value = ''
}
function finishArea() {
  const code = locationCountryCode(props.countryCode)
  const area = makeMetaArea(draft.value)
  if (!code || !countryData.value || !area || !draft.value.every(p => pointInCountry(p, countryData.value!))) {
    locationError.value = 'Draw a valid area using at least three distinct points, without crossing its edges.'; return
  }
  emit('update:modelValue', { countryCode: code, area })
  discardDraft()
}
function inputPosition(lng: number | string, lat: number | string): GeoPosition | null {
  if (String(lng).trim() === '' || String(lat).trim() === '') return null
  const coordinates: unknown = [Number(lng), Number(lat)]
  return isGeoPosition(coordinates) ? coordinates : null
}
function submitCoordinates() {
  const coords = inputPosition(longitude.value, latitude.value)
  if (!coords) { locationError.value = 'Enter a valid latitude and longitude.'; return }
  choosePosition(coords)
}
function submitAreaCoordinates() {
  const coords = inputPosition(areaLng.value, areaLat.value)
  if (!coords) { locationError.value = 'Enter a valid latitude and longitude.'; return }
  choosePosition(coords)
  if (!locationError.value) { areaLat.value = ''; areaLng.value = '' }
}
function removePart(part: 'area' | 'point') {
  if (!current.value) return
  const next = { ...current.value }
  delete next[part]
  emit('update:modelValue', parseMetaLocation(next))
  if (part === 'area') discardDraft()
  locationError.value = ''
}
function clearLocation() { emit('update:modelValue', null); discardDraft() }
</script>

<style scoped>
.location-mode, .location-primary, .location-secondary { cursor: pointer; border: 1px solid #000; padding: 6px 10px; font-size: 12px; min-height: 34px; }
.location-mode { color: #444; border-color: #bbb; }
.location-mode.selected, .location-primary { background: #000; color: #fff; border-color: #000; }
.location-mode:not(.selected):hover, .location-secondary:hover { border-color: #000; background: #eee; }
.location-coordinate { display: block; border: 1px solid #bbb; width: 100%; min-width: 0; padding: 7px; color: #111; margin-top: 3px; }
.location-primary:disabled, .location-secondary:disabled { opacity: .35; cursor: not-allowed; }
</style>
