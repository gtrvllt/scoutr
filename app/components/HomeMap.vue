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
      <span><span class="inline-block size-3 bg-[#04bcaf]"></span> Street View coverage</span>
      <span><span class="inline-block size-3 bg-[#d7d7d7]"></span> No coverage listed</span>
    </p>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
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

onMounted(async () => {
  const track = tickerTrackRef.value
  if (track) {
    tickerResize = new ResizeObserver(() => {
      // The two strips have identical width. Keep a consistent travel speed.
      tickerDuration.value = Math.max(12, track.scrollWidth / 2 / 45)
    })
    tickerResize.observe(track)
  }
  const config = useRuntimeConfig()
  const token = config.public.mapboxToken as string | undefined

  const mapboxgl = (await import('mapbox-gl')).default
  if (!token) {
    console.error('MAPBOX_TOKEN missing. Set NUXT_PUBLIC_MAPBOX_TOKEN in .env')
  }
  mapboxgl.accessToken = token || ''

  try {
    countries.value = await fetchCountries()
  } catch (e) {
    console.error('Error fetching countries', e)
  }

  let geojsonData: FeatureCollection | null = null
  try {
    const res = await fetch('https://raw.githubusercontent.com/datasets/geo-boundaries-world-110m/master/countries.geojson')
    const data = (await res.json()) as FeatureCollection & { features: Array<any> }
    if (countries.value.length > 0) {
      data.features.forEach((feature: any) => {
        const code = feature?.properties?.iso_a2?.toUpperCase?.()
        if (code) {
          const c = countries.value.find((c: any) => c.code === code)
          feature.properties.isCovered = c?.isCovered || false
        }
      })
    }
    geojsonData = data
  } catch (e) {
    console.error('Erreur lors de la récupération des données GeoJSON :', e)
  }

  if (!geojsonData || !mapContainerRef.value) return

  const map = new (mapboxgl as any).Map({
    container: mapContainerRef.value,
    style: {
      version: 8,
      sources: {},
      layers: [{ id: 'background', type: 'background', paint: { 'background-color': '#e8eded' } }],
    },
    projection: { name: 'globe' },
    center: [0, 20],
    zoom: 1.8,
    renderWorldCopies: false,
    minZoom: -2,
    maxZoom: 5,
    cooperativeGestures: true,
    attributionControl: true,
    localIdeographFontFamily: 'sans-serif',
  })

  mapRef = map

  map.on('load', () => {
    isLoading.value = false
    map.setFog({ range: [10, 20], color: '#e8eded', 'high-color': '#fbfefe', 'space-color': '#fbfefe', 'horizon-blend': 0.015, 'star-intensity': 0 })
    ;(map as any).setPrefetchZoomDelta?.(0)

    map.scrollZoom.enable()
    map.doubleClickZoom.enable()
    map.boxZoom.enable()
    map.keyboard.enable()
    map.dragRotate.disable()
    map.touchZoomRotate.enable()
    ;(map.touchZoomRotate as any).disableRotation?.()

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
        'fill-color': ['case', ['boolean', ['get', 'isCovered'], false], '#04BCAF', '#d7d7d7'],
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
        'fill-color': ['case', ['boolean', ['get', 'isCovered'], false], '#58d4c9', '#eeeeee'],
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
      map.jumpTo({ center: [0, 20], zoom: Math.min(3, Math.log2(diameter * Math.PI / 512)) })
    }
    fitWorld()
    map.on('resize', fitWorld)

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

    // Query the base fill directly on map motion; the highlight never intercepts the hit test.
    map.on('mousemove', (e: any) => {
      setHoveredCountry(map.queryRenderedFeatures(e.point, { layers: ['countries-fill'] })[0])
    })
    map.on('mouseout', () => setHoveredCountry())

    map.on('click', 'countries-fill', (e: any) => {
      const feature = e.features?.[0]
      const code = feature?.properties?.iso_a2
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

