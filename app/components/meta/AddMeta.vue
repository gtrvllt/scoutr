<template>
  <div ref="creationContainer" class="add-meta-container space-y-4" :inert="!countryCode || submitting" :aria-busy="submitting">
    <transition name="fade">
      <div class="add-meta-block" :class="hideClose ? '' : 'border-2 border-black'">
        <form id="add-meta-form" :class="{ 'add-meta-open': isCreating }" @submit.prevent="onSubmit">
          <div v-if="isCreating" class="add-meta-fields flex flex-col gap-4 bg-white/95" :class="noPadding ? 'px-0 py-4' : 'p-6'">
            <div class="flex flex-col gap-6 lg:flex-row">
            <div class="media-panel flex flex-1 cursor-pointer flex-col " @dragover.prevent @drop.prevent="onDrop">
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
              <div class="image-container border-2 border-black">
                <div v-if="!preview"
                  class="flex  h-48 flex-col items-center justify-center gap-3 text-sm text-neutral-600"
                  @click="triggerFileDialog">

                  <!-- use the SVG file from public/ so it's the actual addImage.svg asset -->
                  <img src="/addImage.svg" alt="Add image" class="w-6 h-6 text-neutral-500 mx-auto" />

                  <p class="text-xs text-neutral-400">Click or drag an image</p>
                </div>
                <div v-else class="relative h-48 overflow-hidden">
                  <img :src="preview" alt="Prévisualisation" class="h-full w-full object-cover" />
                  <button type="button"
                    class="absolute right-3 top-3  bg-white/80 px-3 py-1 text-xs border-1 border-black cursor-pointer"
                    @click.stop="resetImage">
                    clear
                  </button>
                </div>
              </div>
              <input ref="pasteInput" type="text" class="border-2 border-black px-4 py-2 mt-2 text-sm"
                aria-label="Paste an image" placeholder="Or paste your image" @paste.prevent="onPaste" @click.prevent="" />
            </div>

            <div class="flex flex-1 flex-col gap-4">
              <div class="meta-name-tags flex flex-col gap-4 lg:flex-row">
                <input v-model="form.name" type="text" class="w-full px-5 py-2 text-base h-10 shadow-inner"
                  aria-label="Meta name" placeholder="Meta name" />
                <div class="tag-select w-full min-w-0">
                  <div class="relative">
                    <SelectedMetaTag v-if="selectedTags[0]" :tag="selectedTags[0]" @remove="removeTag(selectedTags[0]!)" />
                    <input v-else ref="tagInput" v-model="tagSearch" type="text" class="w-full h-10 px-4 py-2 text-sm"
                      :class="showErrors && selectedTags.length === 0 ? 'ring-2 ring-black' : ''"
                      aria-label="Add a tag" placeholder="Add a tag" :aria-invalid="showErrors && !selectedTags.length"
                      @keydown.enter.prevent="handleTagEnter"
                      @keydown.down.prevent="navigateSuggestions(1)"
                      @keydown.up.prevent="navigateSuggestions(-1)"
                      @keydown.tab="handleTabKey"
                      @input="filterSuggestions" @focus="tagFocused = true"
                      @blur="tagFocused = false" />
                    <ul v-if="!selectedTags.length && suggestions.length && tagFocused"
                      class="suggestions absolute z-10 mt-2 max-h-40 w-full overflow-y-auto border-2 border-black bg-white text-sm">
                      <li v-for="(suggestion, index) in suggestions" :key="suggestion"
                        class="cursor-pointer px-4 py-2 hover:bg-neutral-100"
                        :class="{ 'bg-neutral-100': index === activeSuggestionIndex }"
                        @pointerdown.prevent="addTag(suggestion)">
                        {{ truncate(suggestion) }}
                      </li>
                    </ul>
                    <p v-if="showErrors && selectedTags.length === 0" class="flex items-center gap-1 mt-1 text-xs text-black font-medium">
                      <span>✕</span> A tag is required
                    </p>
                  </div>
                </div>

              </div>
              <textarea v-model="form.description" rows="3" class="w-full shadow-inner px-5 py-4 text-base lg:min-h-0 lg:flex-1 lg:resize-none"
                aria-label="Description (optional)" placeholder="Description (optional)"></textarea>
            </div>
            <img v-if="!hideClose" class="close-add-meta cursor-pointer" :src="closeIcon" @click="onClose">
            </div>
            <MetaPremiumOptions :pending="locationPending">
              <MetaGalleryPicker v-model="extraPhotos" class="min-w-0 border border-neutral-200 p-3" />
              <MetaLocationPicker :country-code="countryCode" v-model="location" @update:pending="locationPending = $event" />
            </MetaPremiumOptions>
          </div>
          <div v-if="isCreating && showErrors" role="alert" class="text-sm font-semibold">
            <p v-if="!form.file">Choose an image.</p>
            <p v-if="!form.name.trim()">Enter a meta name.</p>
          </div>
          <button type="button"
            class="add-meta-button group flex items-center justify-center transition hover:bg-black hover:text-white cursor-pointer"
            :class="isCreating ? 'border-1 border-black' : ''"
            :disabled="isCreating && (!country || submitting || locationPending)"
            :style="{ width: isCreating ? (noPadding ? '100%' : 'calc(100% - 48px)') : '100%', margin: isCreating ? (noPadding ? '0' : '0 24px 24px') : '0' }"
            @click="onSubmit">

            {{ submitting ? 'Saving…' : isCreating ? 'Add the meta' : country && !hideClose ? 'New Meta' : 'Add a meta' }}
            <span class="ml-3 flex items-center justify-center">
              <!-- spinner -->
              <svg v-if="submitting" width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"
                class="animate-spin">
                <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="2" fill="none" stroke-opacity="0.25" />
                <path d="M10 2a8 8 0 0 1 8 8" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" />
              </svg>
              <!-- plus -->
              <svg v-else-if="!isCreating" width="21" height="20" viewBox="0 0 21 20" xmlns="http://www.w3.org/2000/svg"
                class="transition group-hover:text-white">
                <path
                  d="M10.5 0C4.989 0 0.5 4.489 0.5 10C0.5 15.511 4.989 20 10.5 20C16.011 20 20.5 15.511 20.5 10C20.5 4.489 16.011 0 10.5 0ZM10.5 2C14.9301 2 18.5 5.56988 18.5 10C18.5 14.4301 14.9301 18 10.5 18C6.06988 18 2.5 14.4301 2.5 10C2.5 5.56988 6.06988 2 10.5 2ZM9.5 5V9H5.5V11H9.5V15H11.5V11H15.5V9H11.5V5H9.5Z"
                  fill="currentColor" />
              </svg>
              <!-- check -->
              <svg v-else width="21" height="20" viewBox="0 0 21 20" xmlns="http://www.w3.org/2000/svg"
                class="transition group-hover:text-white">
                <circle cx="10.5" cy="10" r="9" stroke="currentColor" stroke-width="2" fill="none" />
                <path d="M6.5 10.5L9.5 13.5L15 8" stroke="currentColor" stroke-width="2" fill="none"
                  stroke-linecap="round" stroke-linejoin="round" />
              </svg>
            </span>
          </button>
        </form>
      </div>
    </transition>


    <p role="alert" v-if="submitError" class="text-sm text-black">{{ submitError }}</p>
  </div>
</template>

<script setup lang="ts">
import { destinations } from '~/lib/destinations'
import { isAllowedMetaTag, hasSingleMetaTag, normalizeMetaTag } from '~/lib/metaTag'
import { computed, reactive, ref, watch } from 'vue'
import { useSupabaseClient } from '~/lib/supabase.client'
import { useAuthStore } from '~/stores/auth'
import { createMeta as apiCreateMeta } from '~/lib/supabase.api'
import { type MetaLocation } from '~/lib/metaLocation'
import MetaLocationPicker from './MetaLocationPicker.vue'
import MetaPremiumOptions from './MetaPremiumOptions.vue'
import { uploadExtraPhotos, type ExtraPhoto } from '~/lib/metaMedia'
import closeIcon from '@/assets/icons/close.svg'
const onClose = () => {
  if (!submitting.value) isCreating.value = false
}

import type { Meta } from '@/types/meta'

const props = defineProps<{ country: { code: string; name: string } | null; open?: boolean; hideClose?: boolean; noPadding?: boolean }>()
const emit = defineEmits<{ (e: 'meta-added', meta: Meta): void }>()

const supabase = useSupabaseClient()
const authStore = useAuthStore()
const toast = useToast()

const isCreating = ref(props.open || !props.country)
const submitting = ref(false)
defineExpose({ isCreating, submitting })
const creationContainer = ref<HTMLElement | null>(null)
// The All metas page handles dismissal of its entire form, including its country picker.
useMetaCreationDismissal(
  () => !props.hideClose && isCreating.value && !submitting.value,
  () => [creationContainer.value],
  onClose,
)
const submitError = ref<string | null>(null)
const showErrors = ref(false)
const preview = ref<string | null>(null)
const extraPhotos = ref<ExtraPhoto[]>([])
const location = ref<MetaLocation | null>(null)
const locationPending = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const pasteInput = ref<HTMLInputElement | null>(null)
const availableTagNames = ref<string[]>([])
const selectedTags = ref<string[]>([])
const tagSearch = ref('')
const tagInput = ref<HTMLInputElement | null>(null)
const suggestions = ref<string[]>([])
const activeSuggestionIndex = ref(-1)
const tagFocused = ref(false)

const form = reactive({
  name: '',
  description: '',
  file: null as File | null,
})


const countryCode = computed(() => props.country?.code?.toUpperCase?.())

const isValid = computed(() => !!form.name.trim() && !!form.file && !!countryCode.value && hasSingleMetaTag(selectedTags.value) && !locationPending.value)

// Move loadTags definition above watcher to fix ReferenceError
const loadTags = async () => {
  const { data, error } = await supabase
    .from('meta_tags')
    .select('name')
    .order('name')
  if (error) {
    console.error('Error fetching tags', error)
    availableTagNames.value = []
    return
  }
  // deduplicate tag names across countries
  availableTagNames.value = [...new Set((data ?? []).map((t) => t.name).filter(isAllowedMetaTag))]
  filterSuggestions()
}

watch(countryCode, async (val) => {
  selectedTags.value = []
  if (!val) {
    availableTagNames.value = []
    isCreating.value = true
    return
  }
  await loadTags()
}, { immediate: true })

watch(() => props.country, (val) => {
  if (!val) {
    isCreating.value = true
  }
})

const filterSuggestions = () => {
  const query = tagSearch.value.trim().toLowerCase()
  const base = availableTagNames.value.filter((tag) => !selectedTags.value.includes(tag))
  suggestions.value = query ? base.filter((tag) => tag.toLowerCase().includes(query)) : base.slice(0, 8)
  activeSuggestionIndex.value = -1
}

const navigateSuggestions = (dir: number) => {
  if (!suggestions.value.length) return
  activeSuggestionIndex.value = (activeSuggestionIndex.value + dir + suggestions.value.length) % suggestions.value.length
}

const handleTabKey = (e: KeyboardEvent) => {
  if (activeSuggestionIndex.value >= 0 && suggestions.value[activeSuggestionIndex.value]) {
    e.preventDefault()
    addTag(suggestions.value[activeSuggestionIndex.value]!)
  } else if (suggestions.value.length) {
    e.preventDefault()
    addTag(suggestions.value[0]!)
  }
}

const addTag = (tag: string) => {
  const value = normalizeMetaTag(tag)
  if (!isAllowedMetaTag(value)) return
  selectedTags.value = [value]
  tagSearch.value = ''
  suggestions.value = []
  activeSuggestionIndex.value = -1
}

const truncate = (s: string, max = 20) => {
  if (!s) return s
  return s.length > max ? s.slice(0, max) + '…' : s
}

const removeTag = (tag: string) => {
  selectedTags.value = selectedTags.value.filter((t) => t !== tag)
  filterSuggestions()
  nextTick(() => tagInput.value?.focus())
}

const handleTagEnter = async () => {
  if (activeSuggestionIndex.value >= 0 && suggestions.value[activeSuggestionIndex.value]) {
    addTag(suggestions.value[activeSuggestionIndex.value]!)
    return
  }
  const value = normalizeMetaTag(tagSearch.value)
  if (!isAllowedMetaTag(value)) return
  if (availableTagNames.value.includes(value)) {
    addTag(value)
  } else {
    await createTag(value)
  }
}

const createTag = async (value: string) => {
  if (!countryCode.value || !isAllowedMetaTag(value)) return
  try {
    const { error } = await supabase
      .from('meta_tags')
      .upsert({ name: value }, { onConflict: 'name' })
    if (error) throw error
    if (!availableTagNames.value.includes(value)) {
      availableTagNames.value.push(value)
    }
    addTag(value)
  } catch (err) {
    console.error('Error creating tag', err)
    submitError.value = 'Could not save this tag. Try again.'
  }
}

const triggerFileDialog = () => {
  fileInput.value?.click()
}

const onFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  setFile(file || null)
}

const onDrop = (event: DragEvent) => {
  const file = event.dataTransfer?.files?.[0]
  setFile(file || null)
}

const onPaste = (event: ClipboardEvent) => {
  const file = event.clipboardData?.files?.[0]
  if (file && file.type.startsWith('image/')) {
    setFile(file)
  } else {
    const text = event.clipboardData?.getData('text')
    if (text) {
      submitError.value = 'Paste an image file.'
      window.setTimeout(() => (submitError.value = null), 3000)
    }
  }
}

const revokePreview = () => {
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
    preview.value = null
  }
}

const setFile = (file: File | null) => {
  submitError.value = null
  if (file && !file.type.startsWith('image/')) {
    submitError.value = 'Choose an image file.'
    return
  }
  revokePreview()
  if (!file) {
    form.file = null
    return
  }
  form.file = renameFile(file)
  preview.value = URL.createObjectURL(form.file)
}

const resetImage = () => {
  form.file = null
  revokePreview()
}

const generateId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2)
}

const renameFile = (file: File) => {
  const extension = file.name.split('.').pop()
  const newName = `${generateId()}.${extension}`
  return new File([file], newName, { type: file.type })
}


const uploadImage = async (file: File) => {
  if (!authStore.user) throw new Error('Sign in to upload an image')

  const path = `public/${file.name}`

  const { error } = await supabase.storage
    .from('images')
    .upload(path, file)

  if (error) throw error

  const { data } = supabase.storage.from('images').getPublicUrl(path)
  return data.publicUrl
}

const onSubmit = async () => {
  if (submitting.value || !ensureAccess()) return
  if (!isCreating.value) {
    isCreating.value = true
    return
  }
  showErrors.value = true
  if (!isValid.value || !props.country) return
  await submit()
}

const ensureAccess = () => {
  if (!countryCode.value) {
    submitError.value = 'Select a country first.'
    return false
  }
  if (!authStore.isLogged) {
    authStore.isLoginOpen = true
    return false
  }
  if (!authStore.hasUsername) {
    submitError.value = authStore.needsUsername ? 'Choose your username before creating a meta.' : 'Your profile is not ready. Try again from the account menu.'
    return false
  }
  return true
}

const submit = async () => {
  if (!isValid.value || !countryCode.value || !form.file) return
  submitting.value = true
  submitError.value = null
  try {
    const id = countryCode.value
    const parent = destinations.get(id)?.parentCode
    if (parent) {
      const { data, error } = await supabase.from('destinations').select('id').eq('id', id).maybeSingle()
      if (error || !data) throw new Error('This destination is in preview. Saving is not available yet.')
    }
    const imageUrl = await uploadImage(form.file)
    const additional = await uploadExtraPhotos(extraPhotos.value, file => uploadImage(renameFile(file)))
    const payload = {
      name: form.name.trim(),
      description: form.description,
      tags: JSON.stringify(selectedTags.value),
      image_url: imageUrl,
      country_code: parent ?? id,
      ...(parent ? { destination_id: id } : {}),
      user_id: authStore.user?.id,
      created_by: authStore.user?.id,
      metadata: additional.length || location.value ? { ...(additional.length ? { additional_image_urls: additional } : {}), ...(location.value ? { location: location.value } : {}) } : null
    }
    const { data, error } = await apiCreateMeta(payload)
    if (error) throw error
    toast.add({ title: 'Meta added', color: 'neutral' })
    emit('meta-added', data as Meta)
    resetForm()
    isCreating.value = false
  } catch (err: any) {
    console.error(err)
    submitError.value = err?.message ?? 'Unable to save this meta.'
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  form.name = ''
  extraPhotos.value = []
  location.value = null
  locationPending.value = false
  form.description = ''
  form.file = null
  revokePreview()
  selectedTags.value = []
  tagSearch.value = ''
  suggestions.value = []
  submitError.value = null
  showErrors.value = false
}
</script>

<style scoped>
.add-meta-button {
  /* Add a meta */
  box-sizing: border-box;
  /* Auto layout */
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 16px 0px;
  gap: 10px;

  width: 100%;
  height: 56px;

  /* Inside auto layout */
  flex: none;
  order: 0;
  align-self: stretch;
  flex-grow: 0;

}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.close-add-meta {
  position: relative;
  top: 0px;
  right: 0px;
  height: 24px;
  width: 24px;
}
</style>
