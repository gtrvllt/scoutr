<template>
  <div class="map-container">
    <div class="destination-banner">
      <span class="sr-only">Please select a destination</span>
      <div ref="tickerTrackRef" class="destination-track" :style="{ animationDuration: tickerDuration + 's' }" aria-hidden="true">
        <div v-for="copy in 2" :key="copy" class="destination-strip">
          <span v-for="(message, index) in bannerStrip" :key="index">{{ hoveredCountry || message }} //// <span>↗</span></span>
        </div>
      </div>
    </div>
    <div class="map-frame relative">
      <div v-if="isLoading" class="absolute inset-0 flex items-center justify-center z-10 bg-white/60">
        <span class="text-gray-500 text-sm font-medium">Loading...</span>
      </div>
      <div ref="mapContainerRef" class="map-surface"></div>
    </div>
    <p class="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-3 text-xs text-black">
      <span><span class="inline-block size-3" :style="{ backgroundColor: authStore.mapColor }"></span> Street View coverage</span>
      <span><span class="inline-block size-3 bg-[#d7d7d7]"></span> No coverage listed</span>
    </p>
  </div>
</template>
<script setup lang="ts">
import { destinations } from '~/lib/destinations'
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { hoverMapColor } from '~/lib/mapColor'
import type { Point } from 'maplibre-gl'
import type { FeatureCollection } from 'geojson'
import { useRouter } from 'vue-router'
import { fetchCountries } from '~/composables/useCountries'
import { useCountryListStore } from '~/stores/countryList'

const mapContainerRef = ref<HTMLDivElement | null>(null)
const isLoading = ref(true)
let mapRef: any = null
let hoveredFeatureIdRef: any = null
let lastHoveredNameRef: string | null = null

const bannerMessages = ['Now boarding', 'Where to next?', 'Let’s scout']
const bannerStrip = Array.from({ length: 6 }, () => bannerMessages).flat()
const tickerTrackRef = ref<HTMLDivElement | null>(null)
const tickerDuration = ref(30)
let tickerResize: ResizeObserver | null = null
const hoveredCountry = ref<string | null>(null)
const countries = ref<any[]>([])

const router = useRouter()
const countryListStore = useCountryListStore()
const authStore = useAuthStore()

watch(() => authStore.mapColor, color => {
  if (!mapRef?.getLayer('countries-fill') || !mapRef?.getLayer('countries-hover')) return
  mapRef.setPaintProperty('countries-fill', 'fill-color', ['case', ['boolean', ['get', 'isCovered'], false], color, '#d7d7d7'])
  mapRef.setPaintProperty('countries-hover', 'fill-color', ['case', ['boolean', ['get', 'isCovered'], false], hoverMapColor(color), '#eeeeee'])
})

onMounted(async () => {
  const track = tickerTrackRef.value
  if (track) {
    tickerResize = new ResizeObserver(() => {
      // The two strips have identical width. Keep a consistent travel speed.
      tickerDuration.value = Math.max(12, track.scrollWidth / 2 / 45)
    })
    tickerResize.observe(track)
  }
  const { Map: GlobeMap, NavigationControl } = await import('maplibre-gl')

  try {
    countries.value = await fetchCountries()
  } catch (e) {
    console.error('Error fetching countries', e)
  }

  let geojsonData: FeatureCollection | null = null
  try {
    const res = await fetch('/data/home-globe.geojson')
    const data = (await res.json()) as FeatureCollection & { features: Array<any> }
    const covered = new Set(countries.value.filter(c => c.isCovered).map(c => c.code))
    for (const feature of data.features) {
      const props = feature.properties
      if (!props?.iso_a2) continue
      const entry = destinations.get(props.iso_a2)
      props.isCovered = entry?.covered ?? covered.has(props.iso_a2)
      if (entry) props.name = entry.name
    }
    geojsonData = data
  } catch (e) {
    console.error('Erreur lors de la récupération des données GeoJSON :', e)
  }

  if (!mapContainerRef.value) return
  if (!geojsonData) {
    isLoading.value = false
    countryListStore.setIsCountryListOpen(true)
    return
  }

  const map = new GlobeMap({
    container: mapContainerRef.value,
    style: {
      version: 8,
      projection: { type: 'globe' },
      sources: {},
      layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e8eded' } }],
    },
    center: [0, 20],
    zoom: 1.8,
    renderWorldCopies: false,
    minZoom: -2,
    maxZoom: 10,
    cooperativeGestures: !window.matchMedia('(any-pointer: coarse)').matches,
    attributionControl: { compact: true },
    fadeDuration: 0,
  })

  mapRef = map
  map.addControl(new NavigationControl({ showCompass: false }), 'top-right')

  map.on('load', () => {
    isLoading.value = false
    map.scrollZoom.enable()
    map.doubleClickZoom.enable()
    map.boxZoom.enable()
    map.keyboard.enable()
    map.dragRotate.disable()
    map.touchZoomRotate.enable()
    map.touchZoomRotate.disableRotation()

    map.addSource('countries', {
      type: 'geojson',
      data: geojsonData as any,
      generateId: true,
      attribution: 'Natural Earth',
    } as any)

    map.addLayer({
      id: 'countries-fill',
      type: 'fill',
      source: 'countries',
      filter: ['!=', ['get', 'iso_a2'], 'AQ'],
      paint: {
        'fill-color': ['case', ['boolean', ['get', 'isCovered'], false], authStore.mapColor, '#d7d7d7'],
        'fill-opacity': 1,
      },
    })

    // A separate filtered fill makes the hovered country visibly lighter on the globe.
    map.addLayer({
      id: 'countries-hover',
      type: 'fill',
      source: 'countries',
      filter: ['==', ['id'], -1],
      paint: {
        'fill-color': ['case', ['boolean', ['get', 'isCovered'], false], hoverMapColor(authStore.mapColor), '#eeeeee'],
        'fill-opacity': 1,
      },
    })

    map.addLayer({
      id: 'countries-outline',
      type: 'line',
      source: 'countries',
      filter: ['!=', ['get', 'iso_a2'], 'AQ'],
      paint: { 'line-color': '#666666', 'line-width': 0.9 },
    })

    const fitWorld = () => {
      const frame = mapContainerRef.value
      if (!frame) return
      const { clientWidth: width, clientHeight: height } = frame
      const padding = width < 760 ? 42 : 32
      const diameter = Math.max(100, Math.min(width, height) - padding * 2)
      // Compensate for MapLibre’s perspective at the initial latitude.
      const zoom = Math.log2(diameter * Math.PI / 512) + (width < 760 ? 0.1 : 0.3)
      map.jumpTo({ center: [0, 20], zoom: Math.min(3, zoom) })
    }
    fitWorld()
    // Mobile browser chrome can resize the viewport during a gesture.
    let initialZoom = map.getZoom()
    let exploring = false
    map.on('movestart', event => {
      if (event.originalEvent || map.getZoom() !== initialZoom) exploring = true
    })
    map.on('resize', () => {
      if (!exploring && map.getZoom() === initialZoom) {
        fitWorld()
        initialZoom = map.getZoom()
      }
    })

    const setHoveredCountry = (feature: any = null) => {
      const id = feature?.id ?? null
      const name = feature?.properties?.name ?? null
      if (hoveredFeatureIdRef !== id) {
        hoveredFeatureIdRef = id
        map.setFilter('countries-hover', ['==', ['id'], id ?? -1])
      }
      if (lastHoveredNameRef !== name) {
        lastHoveredNameRef = name
        hoveredCountry.value = name
      }
      map.getCanvas().style.cursor = feature ? 'pointer' : ''
    }

    const countryAt = (point: Point, radius: number) => {
      const options = { layers: ['countries-fill'] }
      // A direct hit always wins, including near a border.
      const direct = map.queryRenderedFeatures(point, options)[0]
      if (direct) return direct

      // Over water, compare nearby coastlines in screen pixels, independent of zoom.
      const { x, y } = point
      const nearby = map.queryRenderedFeatures([
        [x - radius, y - radius], [x + radius, y + radius],
      ], options)
      let closest: typeof direct
      let distance = radius
      for (const feature of nearby) {
        if (!feature.properties?.iso_a2) continue
        const geometry = feature.geometry
        const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates
          : geometry.type === 'Polygon' ? [geometry.coordinates] : []
        for (const polygon of polygons) {
          for (const vertex of polygon[0] ?? []) {
            const d = point.dist(map.project([vertex[0]!, vertex[1]!]))
            if (d < distance) {
              distance = d
              closest = feature
            }
          }
        }
      }
      return closest
    }

    const mouseRadius = 12
    map.on('mousemove', e => setHoveredCountry(countryAt(e.point, mouseRadius)))
    map.on('mouseout', () => setHoveredCountry())

    map.on('click', e => {
      const touch = window.matchMedia('(pointer: coarse)').matches ||
        ('pointerType' in e.originalEvent && e.originalEvent.pointerType === 'touch')
      const code = countryAt(e.point, touch ? 22 : mouseRadius)?.properties?.iso_a2
      if (code) {
        countryListStore.setIsCountryListOpen(false)
        router.push(`/country/${code}`)
      }
    })

    const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
    let isRecentering = false
    const onMoveEnd = () => {
      if (isRecentering) {
        isRecentering = false
        return
      }
      const c = map.getCenter()
      let lng = c.lng
      let lat = clamp(c.lat, -85, 85)
      const threshold = 175
      let jumped = false
      if (lng > threshold) {
        lng -= 360
        jumped = true
      } else if (lng < -threshold) {
        lng += 360
        jumped = true
      }
      if (jumped || lat !== c.lat) {
        isRecentering = true
        map.jumpTo({ center: [lng, lat], zoom: map.getZoom(), bearing: 0, pitch: 0 })
      }
    }
    map.on('moveend', onMoveEnd)
  })
})

onBeforeUnmount(() => {
  tickerResize?.disconnect()
  if (mapRef) {
    mapRef.remove()
    mapRef = null
  }
})
</script>
<style>
.map-container {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  overflow: hidden;
  background: #fbfefe;
  z-index: 0;
}
.destination-banner {
  color: #000;
  overflow: hidden;
  flex: 0 0 auto;
  padding: 8px 0;
  font-size: clamp(14px, 1.4vw, 22px);
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
}
.destination-track { display: flex; width: max-content; animation: destination-ticker 30s linear infinite; }
.destination-strip { display: flex; flex-shrink: 0; min-width: 100vw; justify-content: space-between; }
.destination-strip > span { display: flex; align-items: center; gap: .65em; padding-inline: .5em; }
.destination-strip > span > span { font-size: 1.3em; }
@keyframes destination-ticker { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .destination-track { animation: none; } }
.map-frame { flex: 1 1 auto; min-height: 0; }
.map-surface { width: 100%; height: 100%; }
</style>

