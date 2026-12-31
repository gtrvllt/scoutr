<template>
  <div class="">
    <Transition name="fade" mode="out-in">

      <!-- ═══════════════════ SETUP ═══════════════════ -->
      <div v-if="quizState === 'setup'" key="setup" class="quiz-setup mx-auto w-[92%] max-w-6xl py-6 sm:py-12 lg:py-16 text-black">
        <header class="mb-6 sm:mb-10">
          <h1 class="text-4xl sm:text-6xl font-bold tracking-tight">Scout</h1>
          <p class="mt-3 text-xl sm:text-2xl font-semibold">Train your geographical eye.</p>
          <p class="mt-2 max-w-xl text-sm sm:text-base leading-relaxed text-neutral-600">
            Explore the world through visual clues. Learn to recognize countries, landscapes and the details that make them unique.
          </p>
        </header>

        <div class="grid lg:grid-cols-2 lg:gap-x-16">
          <div>
            <section>
              <h2 class="text-xl font-bold mb-3">
                Destination
              </h2>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="s in SCOPE_OPTIONS"
                  :key="s.value"
                  class="scout-option"
                  :aria-pressed="scope === s.value"
                  @click="scope = s.value as ScopeType"
                >{{ s.label }}</button>
              </div>

              <input v-if="scope !== 'all'" :key="scope" v-model="destinationSearch" type="search"
                :aria-label="searchLabel" :placeholder="searchLabel"
                class="mt-4 w-full h-11 border border-black rounded-none px-3 text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-black" />

              <!-- Continent picker -->
              <div v-if="scope === 'continents'" class="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
                <p v-if="!matchingContinents.length" role="status" class="col-span-full text-sm p-2">No continents found.</p>
                <label
                  v-for="cont in matchingContinents"
                  :key="cont.code"
                  class="flex items-center gap-2 px-3 py-2 border cursor-pointer transition-colors text-sm select-none"
                  :class="selectedContinents.includes(cont.code)
                    ? 'border-black bg-black text-white'
                    : 'border-black hover:bg-neutral-100'"
                >
                  <input type="checkbox" :value="cont.code" v-model="selectedContinents" class="sr-only" />
                  <span class="flex-1">{{ cont.label }}</span>
                  <UIcon :class="{ invisible: !selectedContinents.includes(cont.code) }" name="i-heroicons-check" class="w-4 h-4 shrink-0" />
                </label>
              </div>
              <p v-if="scope === 'continents' && selectedContinents.length === 0" class="text-xs text-neutral-700 mt-2">
                Select at least one continent
              </p>

              <!-- Country picker -->
              <div v-if="scope === 'countries'">
                <p class="text-sm text-neutral-600 mt-4 mb-2">
                  {{ selectedCountries.length }} selected · Other countries can appear as alternatives
                </p>
                <div class="grid grid-cols-2 gap-1 max-h-64 overflow-y-auto border p-2 bg-white">
                  <p v-if="!matchingCountries.length" role="status" class="col-span-full text-sm p-2">No countries found.</p>
                  <label
                    v-for="c in matchingCountries"
                    :key="c.code"
                    class="flex items-center gap-2 px-2 py-1.5 cursor-pointer text-sm select-none"
                    :class="selectedCountries.includes(c.code) ? 'bg-black text-white' : 'hover:bg-neutral-100'"
                  >
                    <input type="checkbox" :value="c.code" v-model="selectedCountries" class="accent-black shrink-0" />
                    <span>{{ getFlag(c.code) }}</span>
                    <span class="min-w-0 wrap-anywhere">{{ c.name }}</span>
                  </label>
                </div>
              </div>
              <p v-if="scope === 'countries' && !selectedCountries.length" class="text-xs text-neutral-700 mt-2">
                Select at least one country
              </p>
            </section>
            <section>
              <h2 class="text-xl font-bold mb-3">
                Meta source
              </h2>
              <div class="flex flex-wrap gap-2">
                <button
                  class="scout-option"
                  :aria-pressed="!onlyMyMetas"
                  @click="onlyMyMetas = false"
                >All metas</button>
                <button
                  class="scout-option"
                  :aria-pressed="onlyMyMetas"
                  :disabled="!authStore.isLogged"
                  :title="!authStore.isLogged ? 'Sign in to use your own metas' : ''"
                  @click="onlyMyMetas = true"
                >Only my metas</button>
              </div>
              <p v-if="!authStore.isLogged" class="text-xs text-neutral-600 mt-2"><button class="underline" @click="authStore.isLoginOpen = true">Sign in</button> to use only your own metas</p>
            </section>
          </div>
          <div>
            <section v-if="availableTags.length > 0 || hasApprovedMetas">
              <h2 class="text-xl font-bold mb-3">
                Tags <span class="text-neutral-600 normal-case font-normal">(optional)</span>
              </h2>
              <div class="flex flex-wrap gap-2">
                <button v-if="hasApprovedMetas" type="button" class="scout-option inline-flex items-center gap-1.5"
                  :aria-pressed="approvedOnly" @click="approvedOnly = !approvedOnly">
                  <img src="/favicon.svg" alt="" class="size-4 shrink-0 brightness-0" :class="{ invert: approvedOnly }" />
                  Scoutr approved
                </button>
                <button
                  v-for="tag in availableTags"
                  :key="tag"
                  class="scout-option"
                  :aria-pressed="selectedTags.includes(tag)"
                  @click="toggleTag(tag)"
                >{{ tag }}</button>
              </div>
            </section>
            <section>
              <h2 class="text-xl font-bold mb-3">
                Number of questions
              </h2>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="n in PRESET_COUNTS"
                  :key="n"
                  class="scout-option"
                  :aria-pressed="!isCustomCount && questionCount === n"
                  @click="() => { questionCount = n; isCustomCount = false }"
                >{{ n }}</button>
                <input
                  v-if="isCustomCount"
                  ref="customInput"
                  v-model.number="customCount"
                  type="number"
                  min="1" aria-label="Custom question count"
                  max="50"
                  step="1"
                  class="min-h-11 w-20 px-3 py-2 border border-black bg-black text-white text-sm font-medium focus-visible:outline-offset-2 tabular-nums"
                  placeholder="e.g. 15"
                  @keydown="(e) => ['.', ',', 'e', 'E', '+', '-'].includes(e.key) && e.preventDefault()"
                />
                <button
                  v-else
                  class="scout-option"
                  @click="() => { isCustomCount = true; nextTick(() => customInput?.focus()) }"
                >Custom</button>
              </div>
            </section>
          </div>
        </div>

        <footer class="flex flex-col sm:flex-row gap-4 sm:items-center justify-between border-t border-black pt-5 sm:pt-7">
          <p class="text-sm flex-1 min-w-32" role="status">
            <template v-if="metaStore.loading">Loading photos…</template>
            <template v-else-if="metaStore.error">Could not load photos. <button class="underline" @click="metaStore.fetchMetas()">Retry</button></template>
            <template v-else-if="eligibleMetas.length">{{ eligibleMetas.length }} available · {{ roundSize }} {{ roundSize === 1 ? 'question' : 'questions' }} this round</template>
            <template v-else>No photos match. Try other filters.</template>
          </p>
          <button class="flex items-center justify-center gap-6 bg-black text-white font-semibold px-7 py-4 cursor-pointer hover:bg-neutral-800"
            :disabled="!canStart" @click="startQuiz">
            Start scouting <span aria-hidden="true">→</span>
          </button>
        </footer>
      </div>

      <!-- ═══════════════════ PLAYING ═══════════════════ -->
      <div v-else-if="quizState === 'playing'" key="playing" class="quiz-play relative flex flex-col bg-white text-black" :class="{ expanded: fullscreenOpen }">
        <Transition name="fade">
          <div
            v-if="fullscreenOpen"
            class="absolute inset-0 overflow-hidden bg-white"
            @wheel.self="lbEvents.wheel"
          >
            <!-- Image -->
            <img
              v-if="currentQuestion?.meta.image_url"
              :src="currentQuestion.meta.image_url"
              alt=""
              ref="lbPhoto" class="quiz-photo"
              :style="lbStyle"
              v-on="lbEvents"
              draggable="false"
            />

            <div class="absolute top-3 left-2 right-3 flex gap-2 text-base text-white pointer-events-none">
              <button class="pointer-events-auto mr-auto px-2 bg-black/70" aria-label="Quit quiz" @click="quitQuiz">← Quit</button>
              <button v-if="lbScale !== 1" class="pointer-events-auto px-2 sm:px-3 bg-black/70 hover:bg-black cursor-pointer" @click.stop="lbReset">Reset zoom</button>
              <div class="pointer-events-auto flex items-center gap-2 backdrop-blur-sm bg-black/50 px-1.5 sm:px-3 py-1.5">
                <span class="text-base font-medium tabular-nums text-white/80">
                  {{ currentIndex + 1 }}<span class="text-white/50">/{{ totalQuestions }}</span>
                </span>
                <button aria-label="Exit fullscreen" class="grid size-11 place-items-center bg-white cursor-pointer hover:ring-2 hover:ring-black" @click.stop="closeFullscreen">
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.25"><path d="M20 4l-6 6m0-6v6h6M4 20l6-6m-6 0h6v6" /></svg>
                </button>
              </div>
            </div>
          </div>
        </Transition>

        <header class="quiz-heading">
          <button type="button" class="min-h-11 min-w-11 justify-self-start cursor-pointer hover:underline" aria-label="Quit quiz" @click="quitQuiz">
            <span class="hidden sm:inline">← Quit quiz</span><span class="sm:hidden">← Quit</span>
          </button>
          <h1 class="quiz-question-title font-bold text-center">
            <span>Scout the meta</span>
            <span v-if="currentTag" class="quiz-question-tag"><span aria-hidden="true">///</span> {{ currentTag }}</span>
          </h1>
          <span class="justify-self-end tabular-nums">{{ currentIndex + 1 }}/{{ totalQuestions }}</span>
        </header>

        <!-- Question -->
        <div class="quiz-column relative flex-1 flex flex-col mx-auto min-h-0">
          <div class="flex-1 flex flex-col min-h-0">
            <Transition name="slide-question" mode="out-in">
              <div :key="currentIndex" class="flex-1 flex flex-col min-h-0">

                <!-- Image -->
                <div
                  class="quiz-frame relative bg-white overflow-hidden border-2 border-black group flex-1 min-h-0"
                  @wheel.self="inlineEvents.wheel"
                >
                  <img
                    v-if="currentQuestion?.meta.image_url"
                    :src="currentQuestion.meta.image_url"
                    alt="Guess this country"
                    ref="inlinePhoto" class="quiz-photo"
                    :style="inlineStyle"
                    v-on="inlineEvents"
                    draggable="false"
                    loading="eager"
                  />
                  <div v-else class="w-full h-full flex flex-col items-center justify-center text-neutral-600 gap-2">
                    <UIcon name="i-heroicons-photo" class="w-16 h-16" />
                    <span class="text-sm">Image not available</span>
                  </div>
                  <div class="absolute top-2 right-2 flex items-center gap-2 z-10">
                    <button
                      v-if="inlineScale !== 1"
                      type="button"
                      class="min-h-11 bg-black/70 text-white text-xs px-3 py-1 hover:bg-black cursor-pointer"
                      @click.stop="inlineReset"
                    >Reset zoom</button>
                    <button
                      v-if="currentQuestion?.meta.image_url"
                      type="button" aria-label="Fullscreen"
                      class="grid size-11 place-items-center bg-white hover:ring-2 hover:ring-black cursor-pointer"
                      @mousedown.stop @click.stop="fullscreenOpen = true"
                    >
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.25"><path d="M14 4h6v6m0-6-6 6M10 20H4v-6m0 6 6-6" /></svg>
                    </button>
                  </div>
                  <details
                    v-if="answerLocation"
                    open
                    class="quiz-location absolute bottom-2 right-2 border border-black bg-white text-black shadow-sm"
                  >
                    <summary class="cursor-pointer px-3 py-2 text-sm font-semibold">
                      Location · {{ currentQuestion?.correctName }}
                    </summary>
                    <MetaLocationView
                      class="px-2 pb-2"
                      :location="answerLocation"
                      :country-code="answerLocation.countryCode"
                    />
                  </details>
                </div>

                <div ref="quizControls" class="quiz-controls relative isolate flex flex-col shrink-0">
                  <div class="quiz-caption flex items-center justify-between gap-2 text-sm">
                    <div class="flex min-w-0 items-center gap-2 sm:gap-3">
                      <span v-if="fullscreenOpen && currentTag" class="shrink-0 text-sm font-bold uppercase tracking-wider"><span aria-hidden="true">///</span> {{ currentTag }}</span>
                      <strong v-if="answered" class="quiz-meta-title truncate">{{ currentQuestion?.meta.name || currentQuestion?.meta.title }}</strong>
                      <span v-if="answered && currentQuestion?.meta.scoutr === true" class="flex shrink-0 items-center gap-1.5 text-xs font-semibold">
                        <img src="/favicon.svg" alt="" class="size-4 brightness-0" :class="{ invert: fullscreenOpen }" />
                        Scoutr Approved
                      </span>
                    </div>
                    <span v-if="reportWarning" role="status" class="text-xs shrink-0">⚠ {{ reportWarning }}</span>
                  </div>
                  <!-- Choices -->
                  <div class="quiz-choices grid grid-cols-2 shrink-0">
                    <button
                      v-for="choice in currentQuestion?.choices"
                      :key="choice.code"
                      class="relative flex items-center justify-center gap-2 text-center transition-colors border-2"
                      :class="getChoiceClass(choice.code)"
                      :disabled="answered"
                      @click="selectAnswer(choice.code)"
                    >
                      <span class="text-xl shrink-0">{{ getFlag(choice.code) }}</span>
                      <span>{{ choice.name }}</span>
                      <span class="absolute right-1 w-4 text-xl font-bold" aria-hidden="true">{{ !answered ? '' : choice.code === currentQuestion?.correctCode ? '✓' : choice.code === selectedAnswer ? '×' : '' }}</span>
                    </button>
                  </div>

                  <div class="feedback-slot">
                    <div v-if="answered && currentQuestion" class="quiz-feedback">
                      <div class="flex items-center justify-between gap-2">
                        <p role="status" class="text-sm font-bold">
                          {{ lastAnswerCorrect ? '✓ Correct!' : `× Incorrect. It was ${currentQuestion.correctName}` }}
                        </p>
                        <button class="quiz-next shrink-0" @click="currentIndex < totalQuestions - 1 ? nextQuestion() : showResults()">
                          {{ currentIndex < totalQuestions - 1 ? 'Next' : 'Results' }} <span aria-hidden="true">→</span>
                        </button>
                      </div>
                      <div class="flex min-h-0 flex-col gap-2 overflow-y-auto text-sm">
                        <MetaDescription v-if="currentQuestion.meta.description" :meta="currentQuestion.meta" class="shrink-0 wrap-anywhere text-[16px] lg:text-[18px] leading-[1.45]" />
                        <div class="mt-auto flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2">
                          <NuxtLink :to="learnLink(currentQuestion)" target="_blank" rel="noopener" class="underline">Learn this meta ↗</NuxtLink>
                          <StarRating :key="currentQuestion.meta.id" :meta-id="currentQuestion.meta.id" :is-logged-in="authStore.isLogged" />
                          <MetaReport :key="currentQuestion.meta.id" :meta="currentQuestion.meta" @sign-in="fullscreenOpen && closeFullscreen()" />
                        </div>
                      </div>
                    </div>
                    <p v-else class="text-sm text-center pt-4">Click or tap to zoom · Drag to explore</p>
                  </div>
                </div>

              </div>
            </Transition>
          </div>
        </div>
      </div>

      <!-- ═══════════════════ RESULTS ═══════════════════ -->
      <div v-else-if="quizState === 'results'" key="results" class="quiz-results flex flex-col bg-white" style="height: calc(100dvh - 70px - var(--page-bottom-gap, 0px));">
        <!-- Score header -->
        <div class="text-center py-6 px-4 shrink-0 bg-white border-b border-gray-100">
          <div class="inline-flex items-baseline gap-1">
            <span class="text-7xl font-black tabular-nums">{{ score }}</span>
            <span class="text-3xl text-neutral-600 font-bold">/{{ totalQuestions }}</span>
          </div>
        </div>

        <!-- Scrollable list -->
        <div class="flex-1 overflow-y-auto min-h-0 px-4 py-2 max-w-2xl mx-auto w-full">
          <ul class="divide-y divide-black bg-white border-2 border-black">
            <li
              v-for="(q, i) in questions"
              :key="i"
              class="flex items-center gap-3 px-4 py-3"
            >
              <span class="text-lg w-6 text-center shrink-0">{{ q.isCorrect ? '✓' : '×' }}</span>
              <NuxtLink :to="learnLink(q)" aria-label="Learn this meta" class="w-14 h-10 overflow-hidden shrink-0 bg-gray-100">
                <img
                  v-if="q.meta.image_url"
                  :src="q.meta.image_url"
                  alt=""
                  class="w-full h-full object-cover hover:opacity-80 transition-opacity"
                />
              </NuxtLink>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium">{{ getFlag(q.correctCode) }} {{ q.correctName }}</p>
                <p v-if="!q.isCorrect && q.userAnswer" class="text-sm text-neutral-700 line-through">
                  Your answer: {{ getFlag(q.userAnswer) }} {{ getCountryName(q.userAnswer) }}
                </p>
              </div>
            </li>
          </ul>
        </div>

        <!-- Footer buttons -->
        <div class="shrink-0 bg-white border-t border-gray-100 px-4 py-4">
          <div class="flex flex-wrap justify-between gap-3 max-w-2xl mx-auto w-full">
            <UButton
              variant="outline"
              color="neutral"
              leading-icon="i-heroicons-arrow-left"
              @click="() => { quizState = 'setup' }"
            >Change settings</UButton>
            <button v-if="score < totalQuestions" class="border border-black px-3 min-h-11 font-semibold text-sm" @click="retryMistakes">Retry mistakes</button>
            <UButton
              color="neutral"
              leading-icon="i-heroicons-arrow-path"
              :loading="loading"
              @click="restartSameConfig"
            >Scout again</UButton>
          </div>
        </div>
      </div>

    </Transition>

    <dialog ref="quitDialog" class="m-auto bg-white text-black border border-black p-6 backdrop:bg-black/50" aria-labelledby="quit-title" @cancel.prevent="resolveQuit(false)">
      <h2 id="quit-title" class="text-xl font-bold">Leave this quiz?</h2>
      <p class="my-4">Your progress will be lost.</p>
      <div class="flex gap-3">
        <button autofocus class="border border-black px-4 min-h-11" @click="resolveQuit(false)">Keep playing</button>
        <button class="bg-black text-white px-4 min-h-11" @click="resolveQuit(true)">Leave quiz</button>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { onBeforeRouteLeave } from 'vue-router'
import MetaLocationView from '~/components/meta/MetaLocationView.vue'
import { parseMetaLocation } from '~/lib/metaLocation'
import { isQuizMeta } from '~/lib/quizEligibility'
import { primaryMetaTags } from '~/lib/metaTag'
import { pickQuizDistractors } from '~/lib/quizDistractors'
import { countries } from '~/data/countries'
import { useAuthStore } from '~/stores/auth'
import type { Meta } from '~/types/meta'
import { useMetaStore } from '~/stores/meta'

// ─── Types ────────────────────────────────────────────────────────────────────

type ScopeType = 'all' | 'continents' | 'countries'

interface Choice {
  code: string
  name: string
}

interface QuizQuestion {
  meta: Meta
  correctCode: string
  correctName: string
  choices: Choice[]
  userAnswer: string | null
  isCorrect: boolean | null
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PRESET_COUNTS = [5, 10, 20, 30] as const

const SCOPE_OPTIONS = [
  { value: 'all', label: 'All countries' },
  { value: 'continents', label: 'By continent' },
  { value: 'countries', label: 'Specific countries' },
] as const

const CONTINENTS_LIST = [
  { code: 'EU', label: 'Europe'},
  { code: 'AS', label: 'Asia'},
  { code: 'AF', label: 'Africa'},
  { code: 'SA', label: 'South America'},
  { code: 'NA', label: 'North America'},
  { code: 'OC', label: 'Oceania'},
]

// ─── Store ────────────────────────────────────────────────────────────────────

const metaStore = useMetaStore()

// ─── State ────────────────────────────────────────────────────────────────────

const authStore = useAuthStore()
const onlyMyMetas = ref(false)
const quizState = ref<'setup' | 'playing' | 'results'>('setup')
const loading = ref(false)
const quitDialog = ref<HTMLDialogElement>()
let pendingQuit: ((ok: boolean) => void) | undefined
function confirmQuit() {
  if (quizState.value !== 'playing') return true
  if (pendingQuit || !quitDialog.value) return false
  quitDialog.value.showModal()
  return new Promise<boolean>(resolve => { pendingQuit = resolve })
}
function resolveQuit(ok: boolean) {
  quitDialog.value?.close()
  pendingQuit?.(ok)
  pendingQuit = undefined
}
async function quitQuiz() {
  if (await confirmQuit()) {
    closeFullscreen()
    quizState.value = 'setup'
  }
}
onBeforeRouteLeave(() => confirmQuit())
function preventUnload(event: BeforeUnloadEvent) {
  if (quizState.value === 'playing') event.preventDefault()
}
const learnLink = (q: QuizQuestion) => ({ path: '/country/' + q.correctCode, query: { meta: q.meta.id } })
const fullscreenOpen = ref(false)
const quizControls = shallowRef<HTMLElement | null>(null)
const { photo: lbPhoto, scale: lbScale, style: lbStyle, events: lbEvents, reset: lbReset } = useQuizZoom(quizControls)
const { photo: inlinePhoto, scale: inlineScale, style: inlineStyle, events: inlineEvents, reset: inlineReset } = useQuizZoom()

function closeFullscreen() {
  fullscreenOpen.value = false
  lbReset()
}
const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !pendingQuit && fullscreenOpen.value) closeFullscreen()
}
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('beforeunload', preventUnload)
  metaStore.fetchMetas()
})
onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('beforeunload', preventUnload)
})

// Config
const questionCount = ref<number>(10)
const isCustomCount = ref(false)
const customCount = ref<number>(10)
const customInput = ref<HTMLInputElement | null>(null)
const scope = ref<ScopeType>('all')
const destinationSearch = ref('')
const searchLabel = computed(() => scope.value === 'countries' ? 'Search countries' : 'Search continents')
const normalizeDestination = (value: string) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const searchTerm = computed(() => normalizeDestination(destinationSearch.value))
const matchingCountries = computed(() => countries.filter(c => normalizeDestination(c.name).includes(searchTerm.value)))
const matchingContinents = computed(() => CONTINENTS_LIST.filter(c => normalizeDestination(c.label).includes(searchTerm.value)))
watch(scope, () => { destinationSearch.value = '' })
const selectedContinents = ref<string[]>([])
const selectedCountries = ref<string[]>([])
const selectedTags = ref<string[]>([])
const approvedOnly = ref(false)
const hasApprovedMetas = computed(() => metaStore.list.some(meta => meta.scoutr === true && isQuizMeta(meta)))
const practiceCode = String(useRoute().query.country || '').toUpperCase()
if (countries.some(c => c.code === practiceCode)) {
  selectedCountries.value = [practiceCode]
  scope.value = 'countries'
}
watch(() => authStore.isLogged, logged => { if (!logged) onlyMyMetas.value = false })

function toggleTag(tag: string) {
  const idx = selectedTags.value.indexOf(tag)
  if (idx >= 0) selectedTags.value.splice(idx, 1)
  else selectedTags.value.push(tag)
}

// Session
const questions = ref<QuizQuestion[]>([])
const currentIndex = ref(0)
const selectedAnswer = ref<string | null>(null)
const answered = ref(false)

// ─── Computed ─────────────────────────────────────────────────────────────────

const effectiveCount = computed(() =>
  isCustomCount.value ? Math.max(1, Math.min(50, Math.trunc(customCount.value || 1))) : questionCount.value
)

const availableTags = computed(() => {
  const tagSet = new Set<string>()
  for (const meta of metaStore.list) {
    if (!meta.tags) continue
    const tags = Array.isArray(meta.tags) ? meta.tags : [meta.tags]
    tags.forEach(t => t && tagSet.add(t.trim()))
  }
  return [...tagSet].sort()
})

const currentQuestion = computed<QuizQuestion | undefined>(() => questions.value[currentIndex.value])
const currentTag = computed(() => primaryMetaTags(currentQuestion.value?.meta.tags)[0])
const answerLocation = computed(() => {
  const question = currentQuestion.value
  return answered.value && question
    ? parseMetaLocation(question.meta.metadata?.location, question.correctCode)
    : null
})
const reportWarning = computed(() => {
  const count = currentQuestion.value?.meta.outdated_reports ?? 0
  return count > 0 ? `Reported as outdated ${count} ${count === 1 ? 'time' : 'times'}` : ''
})
const totalQuestions = computed(() => questions.value.length)
const score = computed(() => questions.value.filter(q => q.isCorrect === true).length)

const lastAnswerCorrect = computed(() =>
  answered.value && selectedAnswer.value === currentQuestion.value?.correctCode
)

const scopeCodes = computed(() => new Set(countries.filter(c =>
  scope.value === 'all' || (scope.value === 'countries'
    ? selectedCountries.value.includes(c.code)
    : selectedContinents.value.includes(c.continent))
).map(c => c.code)))
const eligibleMetas = computed(() => metaStore.list.filter(meta =>
  isQuizMeta(meta) && scopeCodes.value.has(meta.country_code!) &&
  (!onlyMyMetas.value || meta.user_id === authStore.user?.id) &&
  (!approvedOnly.value || meta.scoutr === true) &&
  (!selectedTags.value.length || selectedTags.value.some(t => Array.isArray(meta.tags) && meta.tags.includes(t)))
))
const roundSize = computed(() => Math.min(effectiveCount.value, eligibleMetas.value.length))
const canStart = computed(() => !loading.value && !metaStore.loading && !metaStore.error && roundSize.value > 0)

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getFlag(code: string): string {
  if (!code || code.length !== 2) return '🏳️'
  return code.toUpperCase().replace(/./g, char => String.fromCodePoint(127397 + char.charCodeAt(0)))
}

function getCountryName(code: string): string {
  return countries.find(c => c.code === code)?.name ?? code
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = a[i]! as T
    a[i] = a[j] as T
    a[j] = tmp
  }
  return a
}

function getChoiceClass(code: string): string {
  if (!answered.value) {
    return 'border-black bg-white text-black hover:bg-black hover:text-white cursor-pointer'
  }
  if (code === currentQuestion.value?.correctCode) {
    return 'border-black bg-black text-white font-bold ring-1 ring-white'
  }
  if (code === selectedAnswer.value) {
    return 'border-black border-dashed bg-white text-black'
  }
  return 'border-neutral-300 bg-neutral-100 text-neutral-600'
}

// ─── Quiz logic ───────────────────────────────────────────────────────────────

function startQuiz() {
  if (!canStart.value) return
  beginRound(shuffle(eligibleMetas.value).slice(0, roundSize.value))
}

function retryMistakes() {
  beginRound(shuffle(questions.value.filter(q => !q.isCorrect).map(q => q.meta)))
}

function beginRound(sampled: Meta[]) {
    const distractorPool = countries.map(c => c.code)
    questions.value = sampled.map(meta => {
      const correctCode = meta.country_code!
      const correctName = getCountryName(correctCode)
      const choices: Choice[] = shuffle([
        { code: correctCode, name: correctName },
        ...pickQuizDistractors(correctCode, distractorPool).map(code => ({
          code,
          name: getCountryName(code),
        })),
      ])
      return { meta, correctCode, correctName, choices, userAnswer: null, isCorrect: null }
    })

    inlineReset()
    currentIndex.value = 0
    selectedAnswer.value = null
    answered.value = false
    quizState.value = 'playing'
}

function selectAnswer(code: string) {
  if (answered.value) return
  selectedAnswer.value = code
  answered.value = true
  const q = questions.value[currentIndex.value]
  if (q) {
    q.userAnswer = code
    q.isCorrect = code === q.correctCode
  }
}

function nextQuestion() {
  currentIndex.value++
  selectedAnswer.value = null
  answered.value = false
  inlineReset()
  lbReset()
}

function showResults() {
  closeFullscreen()
  quizState.value = 'results'
}

async function restartSameConfig() {
  await startQuiz()
}
</script>

<style scoped>
.quiz-play {
  height: calc(100dvh - 70px - var(--page-bottom-gap, 0px));
  --bottom-gap: 12px;
  --feedback-extra: calc(clamp(12px, 4vh, 60px) - var(--bottom-gap));
  padding: clamp(12px, 5vh, 68px) 0 var(--bottom-gap);
  overflow: clip;
}
.quiz-photo {
  position: absolute;
  top: 50%;
  left: 50%;
  translate: -50% -50%;
  max-width: none;
  user-select: none;
}
.quiz-play.expanded { z-index: 50; }
.expanded .quiz-heading, .expanded .quiz-frame { visibility: hidden; }
.expanded .quiz-column { pointer-events: none; }
.quiz-location {
  visibility: visible;
  pointer-events: auto;
  width: min(320px, 90%);
  max-height: max(44px, calc(100% - 68px));
  overflow: auto;
  overscroll-behavior: contain;
}
.quiz-location summary { position: sticky; top: 0; background: white; z-index: 2; }
.quiz-location :deep(h3) { display: none; }
.quiz-location :deep(.location-map-controls) { display: grid; grid-template-columns: repeat(2, auto); }
.quiz-controls {
  pointer-events: auto;
  transition: color 200ms ease;
}
.quiz-controls::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0 auto calc(-1 * var(--bottom-gap)) 50%;
  width: 100vw;
  transform: translateX(-50%);
  pointer-events: none;
  background: rgb(0 0 0 / 70%);
  backdrop-filter: blur(4px);
  opacity: 0;
  transition: opacity 250ms ease;
}
.expanded .quiz-controls::before { opacity: 1; }
.expanded .quiz-controls,
.expanded [role="status"] span,
.expanded :deep(.star-rating-label),
.expanded :deep(.star-rating-guest) { color: white; }
.quiz-heading {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 3%;
  margin-bottom: clamp(10px, 2vh, 24px);
  font-size: clamp(13px, 1.15vw, 18px);
}
.quiz-heading h1 { font-size: clamp(18px, 2.15vw, 34px); }
.quiz-question-title {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: baseline;
  column-gap: .6em;
  row-gap: 2px;
  min-width: 0;
  line-height: 1.15;
}
.quiz-question-tag {
  font-size: .82em;
  letter-spacing: .08em;
  text-transform: uppercase;
  overflow-wrap: anywhere;
}
.quiz-column { width: min(66%, 1120px); }
.quiz-choices {
  gap: clamp(8px, 1.6vh, 20px);
  margin-top: clamp(8px, 1.4vh, 18px);
}
.quiz-choices button {
  min-height: clamp(44px, 6.4vh, 68px);
  padding: 5px 24px;
  overflow-wrap: anywhere;
}
.quiz-setup section { border-top: 1px solid #ddd; padding-block: clamp(18px, 3vh, 32px); }
.quiz-setup button, .quiz-setup label { min-height: 44px; cursor: pointer; }
.scout-option {
  min-width: 44px;
  padding: 6px clamp(10px, 1vw, 18px);
  border: 1px solid black;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 150ms, color 150ms;
}
.scout-option:hover:not(:disabled) { background: #eee; }
.quiz-setup .scout-option[aria-pressed="true"] { background: black; color: white; }
.quiz-setup button:focus-visible { outline: 2px solid black; outline-offset: 3px; }
.quiz-setup button:disabled { opacity: .6; cursor: not-allowed; }
.quiz-setup label:has(input:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: -4px;
}
.quiz-caption { min-height: 32px; }
.quiz-meta-title { font-size: clamp(16px, 1.35vw, 22px); line-height: 1.25; }
.feedback-slot { height: calc(clamp(120px, 18dvh, 156px) + var(--feedback-extra)); padding-top: 8px; }
.quiz-feedback { height: 100%; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: 4px; }
.quiz-choices button { font-weight: 500; }
.quiz-choices button:disabled { opacity: 1; }
@media (max-width: 760px) {
  .quiz-play { padding-top: 6px; --bottom-gap: 8px; --feedback-extra: 0px; }
  .quiz-heading { margin-bottom: 6px; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; }
  .quiz-choices button { padding-inline: 20px; gap: 4px; }
  .quiz-choices button span:first-child { font-size: 16px; }
}
.quiz-next {
  background: white;
  color: black;
  border: 1px solid #000;
  border-radius: 0;
  box-shadow: none;
  padding: 9px 25px;
  text-align: center;
  font-weight: 700;
  cursor: pointer;
}
.quiz-next:hover { background: #eee; }
.quiz-next:focus-visible { outline: 2px solid currentColor; outline-offset: -4px; }
@media (max-width: 900px) {
  .quiz-setup {
    --start-gap: max(4vw, env(safe-area-inset-bottom), env(safe-area-inset-right));
    padding-bottom: calc(5rem + var(--start-gap));
  }
  .quiz-setup footer > button {
    position: fixed;
    right: var(--start-gap);
    bottom: var(--start-gap);
    z-index: 20;
  }
  .quiz-column { width: 92%; }
  .quiz-choices button { font-size: 14px; }
}
@media (max-height: 600px) {
  .quiz-play { --bottom-gap: 8px; overflow-y: auto; padding-block: 8px; }
  .quiz-column { min-height: 320px; }
  .feedback-slot { height: 98px; }
}

/* State transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Question slide */
.slide-question-enter-active,
.slide-question-leave-active {
  transition: all 0.3s ease;
}
.slide-question-enter-from {
  opacity: 0;
  transform: translateX(40px);
}
.slide-question-leave-to {
  opacity: 0;
  transform: translateX(-40px);
}

/* Feedback fade-up */
.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.2s ease;
}
.fade-up-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-up-leave-to {
  opacity: 0;
}
</style>
