<template>
  <div class="meta-location-map">
    <div class="location-map-frame">
      <svg ref="svg" :viewBox="viewBoxValue" class="location-map-svg"
        :class="{ 'location-map-select': editable, 'location-map-panning': dragging }"
        role="img" :aria-label="`Map of ${countryCode}${editable ? ' for choosing a location' : ' showing the meta location'}`"
        @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerUp"
        @pointercancel="cancelPointer" @lostpointercapture="cancelPointer" @wheel.ctrl.prevent="wheelZoom">
        <defs>
          <clipPath :id="clipId"><path :d="countryPath" fill-rule="evenodd" clip-rule="evenodd" /></clipPath>
        </defs>
        <rect :x="viewBox.x" :y="viewBox.y" :width="viewBox.width" :height="viewBox.height" fill="#eef1f1" />
        <path :d="countryPath" fill="#dde0df" fill-rule="evenodd" stroke="#707675" stroke-width="1" vector-effect="non-scaling-stroke" />
        <g :clip-path="`url(#${clipId})`">
          <path v-if="areaPath" :d="areaPath" fill="#04bcaf" fill-opacity="0.36" stroke="#167b73" stroke-width="2" vector-effect="non-scaling-stroke" />
          <path v-if="circle.length" :d="pathForRing(circle, projection)" fill="#000" fill-opacity="0.14" stroke="#111" stroke-width="1.5" vector-effect="non-scaling-stroke" />
          <g fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path v-for="(line, index) in location?.lines" :key="index" :d="pathForLine(line, projection)" vector-effect="non-scaling-stroke" />
            <path v-if="stroke.length" :d="pathForLine(stroke, projection)" vector-effect="non-scaling-stroke" />
          </g>
          <path v-if="draftPath" :d="draftPath" fill="#000" fill-opacity="0.14" stroke="#222" stroke-width="2" stroke-dasharray="6 3" vector-effect="non-scaling-stroke" />
        </g>
        <g v-for="place in visiblePlaces" :key="place.name + place.x">
          <circle :cx="place.x" :cy="place.y" :r="dotSize * (place.capital ? 0.6 : 0.4)" fill="#717575" />
          <text :x="place.x + dotSize" :y="place.y - dotSize * 0.65" :font-size="labelSize" fill="#424646" stroke="#f8fbfb" :stroke-width="labelSize * 0.18" paint-order="stroke" :font-weight="place.capital ? 600 : 400">{{ place.name }}</text>
        </g>
        <g v-for="([x, y], i) in draftProjected" :key="i">
          <circle :cx="x" :cy="y" :r="dotSize * 0.75" fill="white" stroke="black" stroke-width="1.5" vector-effect="non-scaling-stroke" />
        </g>
        <g v-if="pointProjected">
          <circle :cx="pointProjected[0]" :cy="pointProjected[1]" :r="dotSize * 1.65" fill="white" stroke="#101010" stroke-width="1.5" vector-effect="non-scaling-stroke" />
          <circle :cx="pointProjected[0]" :cy="pointProjected[1]" :r="dotSize * 0.9" fill="#101010" />
        </g>
      </svg>
      <div class="location-map-controls" role="group" aria-label="Map controls">
        <button type="button" @click="zoom(0.65)" aria-label="Zoom in" title="Zoom in">+</button>
        <button type="button" @click="zoom(1.55)" aria-label="Zoom out" title="Zoom out">−</button>
        <button type="button" @click="fitCountry(true)" class="location-map-fit" title="Fit all country territories" aria-label="Fit all country territories">Fit</button>
        <button v-if="location && !editable" type="button" @click="fitLocation" class="location-map-fit" title="Fit meta location" aria-label="Fit meta location">◎</button>
      </div>
      <span class="location-map-credit">Natural Earth</span>
    </div>
    <div v-if="location?.area || location?.point || location?.lines" class="location-map-legend">
      <span v-if="location?.lines">━ Freehand</span>
      <span v-if="location?.area"><i class="location-map-area-key" /> Area</span>
      <span v-if="location?.point"><i class="location-map-point-key" /> {{ location.point.radiusKm ? location.point.radiusKm + ' km radius' : 'Precise point' }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'
import { MAX_LINE_POINTS, pathForLine, radiusRing, countryBounds, countryProjection, fitMapBounds, isGeoPosition, pathForCountry, pathForRing, pointInCountry, projectPosition, unprojectPosition, type CountryMapData, type GeoPosition, type MapBounds, type MetaLocation } from '~/lib/metaLocation'

const props = defineProps<{
  countryCode: string
  data: CountryMapData
  location?: MetaLocation | null
  draft?: GeoPosition[]
  pencil?: boolean
  editable?: boolean
}>()
const emit = defineEmits<{ draw: [line: GeoPosition[]]; choose: [position: GeoPosition]; outside: [] }>()
const svg = ref<SVGSVGElement | null>(null)
const clipId = `location-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const projection = computed(() => countryProjection(props.data))
const viewBox = ref<MapBounds>({ x: -180, y: -90, width: 360, height: 180 })
const viewBoxValue = computed(() => `${viewBox.value.x} ${viewBox.value.y} ${viewBox.value.width} ${viewBox.value.height}`)
const countryPath = computed(() => pathForCountry(props.data, projection.value))
const areaPath = computed(() => props.location?.area ? pathForRing(props.location.area.coordinates[0], projection.value) : '')
const draftPath = computed(() => props.draft?.length ? pathForRing(props.draft, projection.value, props.draft.length >= 3) : '')
const draftProjected = computed(() => (props.draft ?? []).map(p => projectPosition(p, projection.value)))
const circle = computed(() => radiusRing(props.location?.point))
const pointProjected = computed(() => props.location?.point ? projectPosition(props.location.point.coordinates, projection.value) : null)
const dotSize = computed(() => viewBox.value.width * 0.009)
const labelSize = computed(() => viewBox.value.width * 0.022)
const visiblePlaces = computed(() => {
  const box = viewBox.value
  const accepted: Array<{ name: string; x: number; y: number; capital: boolean }> = []
  for (const place of props.data.places) {
    const [x, y] = projectPosition(place.coordinates, projection.value)
    if (x < box.x || x > box.x + box.width || y < box.y || y > box.y + box.height) continue
    if (accepted.some(other => Math.abs(x - other.x) < box.width * 0.16 && Math.abs(y - other.y) < box.height * 0.085)) continue
    accepted.push({ name: place.name, x, y, capital: place.capital })
    if (accepted.length >= 24) break
  }
  return accepted
})

function fitCountry(all = false) {
  // France and the USA have widely separated territories; start with the largest mainland.
  const mainOnly = !all && ['FR', 'US'].includes(props.countryCode)
  viewBox.value = countryBounds(props.data, projection.value, mainOnly)
}
function fitLocation() {
  const points = [
    ...circle.value,
    ...(props.location?.lines?.flat() ?? []),
    ...(props.location?.area?.coordinates[0] ?? []),
    ...(props.location?.point ? [props.location.point.coordinates] : []),
  ]
  if (!points.length) return fitCountry()
  // Keep the entire marked region in frame, while single points retain some local context.
  const box = fitMapBounds(points, projection.value)
  const countryBox = countryBounds(props.data, projection.value, ['FR', 'US'].includes(props.countryCode))
  if (box.width < countryBox.width * 0.14) {
    const width = Math.min(countryBox.width, Math.max(box.width, countryBox.width * 0.14))
    const height = width / 1.7
    viewBox.value = { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height }
  } else viewBox.value = box
}
watch(() => props.data, () => props.location ? fitLocation() : fitCountry(), { immediate: true })

function mapPosition(e: { clientX: number; clientY: number }): GeoPosition | null {
  const element = svg.value
  const matrix = element?.getScreenCTM()
  if (!element || !matrix) return null
  const p = element.createSVGPoint()
  p.x = e.clientX; p.y = e.clientY
  const transformed = p.matrixTransform(matrix.inverse())
  return [transformed.x, transformed.y]
}

const stroke = ref<GeoPosition[]>([])
let spacing = 4
watch(() => [props.pencil, props.countryCode], () => cancelPointer())
function sampleStroke(e: PointerEvent, last = false) {
  const pos = mapPosition(e)
  if (!pos || !drag) return
  const previous = stroke.value.at(-1)
  if (previous) {
    const [x, y] = projectPosition(previous, projection.value)
    if (Math.hypot(pos[0] - x, pos[1] - y) * drag.scale < (last ? 1 : spacing)) return
  }
  const geo = unprojectPosition(pos, projection.value)
  if (Math.abs(pos[0]) > 180 * projection.value.longitudeScale || !isGeoPosition(geo) || !pointInCountry(geo, props.data)) {
    if (!previous) emit('outside')
    finishStroke()
    return
  }
  if (stroke.value.length >= MAX_LINE_POINTS) {
    stroke.value = stroke.value.filter((_, i) => i % 2 === 0)
    spacing *= 2
  }
  stroke.value.push(geo)
}
function finishStroke() {
  if (stroke.value.length >= 2) emit('draw', stroke.value)
  cancelPointer()
}
const dragging = ref(false)
let drag: { id: number; clientX: number; clientY: number; x: number; y: number; scale: number; moved: boolean } | null = null
function pointerDown(e: PointerEvent) {
  if (!e.isPrimary || e.button !== 0 || !svg.value) return
  const matrix = svg.value.getScreenCTM()
  if (!matrix?.a) return
  drag = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, x: viewBox.value.x, y: viewBox.value.y, scale: matrix.a, moved: false }
  svg.value.setPointerCapture(e.pointerId)
  if (props.pencil) {
    spacing = 4
    sampleStroke(e)
  }
}
function pointerMove(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  if (props.pencil) return sampleStroke(e)
  const dx = e.clientX - drag.clientX, dy = e.clientY - drag.clientY
  if (!drag.moved && Math.hypot(dx, dy) < 5) return
  drag.moved = true; dragging.value = true
  viewBox.value = { ...viewBox.value, x: drag.x - dx / drag.scale, y: drag.y - dy / drag.scale }
}
function pointerUp(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  if (props.pencil) {
    sampleStroke(e, true)
    return finishStroke()
  }
  const moved = drag.moved
  cancelPointer()
  if (svg.value?.hasPointerCapture(e.pointerId)) svg.value.releasePointerCapture(e.pointerId)
  if (moved || !props.editable) return
  const projected = mapPosition(e)
  if (!projected) return
  // Panning beyond this longitude window must not select a wrapped copy of a country.
  if (Math.abs(projected[0]) > 180 * projection.value.longitudeScale || Math.abs(projected[1]) > 90) { emit('outside'); return }
  const position = unprojectPosition(projected, projection.value)
  if (!isGeoPosition(position) || !pointInCountry(position, props.data)) { emit('outside'); return }
  emit('choose', position)
}
function cancelPointer() { stroke.value = []; drag = null; dragging.value = false }
function zoom(factor: number, anchor?: GeoPosition | null) {
  const box = viewBox.value
  const width = Math.max(0.005, Math.min(360, box.width * factor))
  const height = width / 1.7
  const point = anchor ?? [box.x + box.width / 2, box.y + box.height / 2]
  viewBox.value = { x: point[0] - (point[0] - box.x) * width / box.width, y: point[1] - (point[1] - box.y) * height / box.height, width, height }
}
function wheelZoom(e: WheelEvent) { zoom(e.deltaY > 0 ? 1.2 : 0.83, mapPosition(e)) }
</script>

<style scoped>
.location-map-frame { position: relative; border: 1px solid #bbb; background: #eef1f1; overflow: hidden; }
.location-map-svg { width: 100%; aspect-ratio: 1.7; display: block; touch-action: none; user-select: none; cursor: grab; }
.location-map-svg.location-map-select { cursor: crosshair; }
.location-map-svg.location-map-panning { cursor: grabbing; }
.location-map-controls { position: absolute; top: 8px; right: 8px; display: flex; flex-direction: column; gap: 1px; border: 1px solid #999; background: #999; }
.location-map-controls button { display: grid; place-items: center; min-width: 32px; min-height: 32px; background: #fff; color: #111; font-size: 19px; line-height: 1; cursor: pointer; }
.location-map-controls button:hover, .location-map-controls button:focus-visible { background: #111; color: #fff; }
.location-map-controls button.location-map-fit { font-size: 11px; font-weight: 600; }
.location-map-credit { position: absolute; bottom: 1px; right: 3px; background: #fff9; color: #555; font-size: 8px; }
.location-map-legend { display: flex; flex-wrap: wrap; gap: 12px; font-size: 11px; color: #525252; margin-top: 6px; }
.location-map-legend span { display: inline-flex; gap: 5px; align-items: center; }
.location-map-legend i { width: 11px; height: 11px; display: inline-block; flex: none; }
.location-map-area-key { border: 1px solid #167b73; background: #04bcaf60; }
.location-map-point-key { border-radius: 50%; border: 2px solid #fff; background: #111; outline: 1px solid #111; }
@media (pointer: coarse) { .location-map-controls button { min-width: 44px; min-height: 44px; } }
</style>
