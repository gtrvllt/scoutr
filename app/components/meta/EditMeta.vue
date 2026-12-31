<template>
  <Teleport to="body">
    <Transition name="edit-meta-fade">
      <div v-if="modelValue" class="edit-meta-overlay" @click.self="close">
        <div class="edit-meta-card">
          <div class="edit-meta-header">
            <h2 class="edit-meta-title">Edit meta</h2>
            <button type="button" class="edit-meta-close" @click="close">
              <UIcon name="i-lucide-x" class="size-6 cursor-pointer" />
            </button>
          </div>

          <form class="edit-meta-body" @submit.prevent="onSubmit">
            <!-- Image -->
            <div class="image-panel border-2 border-black cursor-pointer" @dragover.prevent @drop.prevent="onDrop">
              <input ref="fileInput" type="file" accept="image/*" class="hidden" @change="onFileChange" />
              <div class="relative h-48 overflow-hidden" @click="triggerFileDialog">
                <img :src="preview || meta?.image_url" alt="Meta image" class="h-full w-full object-cover" />
                <div class="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/30 transition-colors duration-200">
                  <UIcon name="i-heroicons-camera" class="w-8 h-8 text-white opacity-0 hover-show" />
                </div>
                <button v-if="preview" type="button"
                  class="absolute right-3 top-3 bg-white/80 px-3 py-1 text-xs border border-black cursor-pointer"
                  @click.stop="resetImage">clear</button>
              </div>
              <input type="text" class="w-full border-t-2 border-black px-4 py-2 text-sm" placeholder="Or paste image URL" @paste.prevent="onPaste" @click.prevent="" />
            </div>

            <!-- Fields -->
            <div class="flex flex-col gap-4">
              <input v-model="form.name" type="text" class="w-full h-10 px-5 py-2 text-base border border-gray-200 focus:border-black focus:outline-none" placeholder="Meta name" />

              <!-- Tags -->
              <div class="relative">
                <SelectedMetaTag v-if="selectedTags[0]" :tag="selectedTags[0]" @remove="removeTag(selectedTags[0]!)" />
                <input v-else ref="tagInput" v-model="tagSearch" type="text" class="w-full h-10 px-4 py-2 text-sm border border-gray-200 focus:border-black focus:outline-none"
                  aria-label="Add a tag" placeholder="Add a tag" :aria-invalid="!selectedTags.length"
                  @keydown.enter.prevent="handleTagEnter"
                  @keydown.down.prevent="navigateSuggestions(1)"
                  @keydown.up.prevent="navigateSuggestions(-1)"
                  @keydown.tab="handleTabKey"
                  @input="filterSuggestions"
                  @focus="tagFocused = true"
                  @blur="tagFocused = false" />
                <ul v-if="!selectedTags.length && suggestions.length && tagFocused"
                  class="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto border-2 border-black bg-white text-sm">
                  <li v-for="(s, index) in suggestions" :key="s"
                    class="cursor-pointer px-4 py-2 hover:bg-neutral-100"
                    :class="{ 'bg-neutral-100': index === activeSuggestionIndex }"
                    @pointerdown.prevent="addTag(s)">{{ s }}</li>
                </ul>
              </div>
              <textarea v-model="form.description" rows="4"
                class="w-full px-5 py-4 text-base border border-gray-200 focus:border-black focus:outline-none"
                placeholder="Description" />
            </div>
            <MetaPremiumOptions :pending="locationPending">
              <MetaGalleryPicker v-model="extraPhotos" class="min-w-0 border border-neutral-200 p-3" />
              <MetaLocationPicker :country-code="meta && destinationId(meta)" v-model="location" @update:pending="locationPending = $event" />
            </MetaPremiumOptions>

            <p v-if="submitError" class="text-sm text-rose-600">{{ submitError }}</p>

            <div class="flex justify-end gap-3">
              <button type="button"
                class="px-6 py-2 border-2 border-black text-sm font-medium hover:bg-gray-50 transition-colors"
                @click="close">Cancel</button>
              <button type="submit"
                class="px-6 py-2 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                :disabled="submitting || !form.name || !hasSingleMetaTag(selectedTags) || locationPending">
                {{ submitting ? 'Saving…' : 'Save' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { destinationId } from '~/lib/destinations'
import { isAllowedMetaTag, hasSingleMetaTag, normalizeMetaTag, primaryMetaTags } from '~/lib/metaTag'
import { ref, reactive, watch } from 'vue'
import { encodeScoutrPhoto } from '~/lib/scoutrPhoto'
import { useSupabaseClient } from '~/lib/supabase.client'
import { useAuthStore } from '~/stores/auth'
import { updateMeta as apiUpdateMeta } from '~/lib/supabase.api'
import type { Meta } from '@/types/meta'
import { parseMetaLocation, type MetaLocation } from '~/lib/metaLocation'
import MetaLocationPicker from './MetaLocationPicker.vue'
import MetaPremiumOptions from './MetaPremiumOptions.vue'
import { extraPhotoUrls, uploadExtraPhotos, type ExtraPhoto } from '~/lib/metaMedia'

const props = defineProps<{ modelValue: boolean; meta: Meta | null }>()
const emit = defineEmits<{
  (e: 'update:modelValue', v: boolean): void
  (e: 'meta-updated', meta: Meta): void
}>()

const supabase = useSupabaseClient()
const authStore = useAuthStore()

const form = reactive({ name: '', description: '' })
const selectedTags = ref<string[]>([])
const tagSearch = ref('')
const tagInput = ref<HTMLInputElement | null>(null)
const tagFocused = ref(false)
const suggestions = ref<string[]>([])
const activeSuggestionIndex = ref(-1)
const availableTags = ref<string[]>([])
const preview = ref<string | null>(null)
const newFile = ref<File | null>(null)
const extraPhotos = ref<ExtraPhoto[]>([])
const location = ref<MetaLocation | null>(null)
const locationPending = ref(false)
const fileInput = ref<HTMLInputElement | null>(null)
const submitting = ref(false)
const submitError = ref<string | null>(null)

watch(() => [props.meta, props.modelValue] as const, async ([meta, open]) => {
  if (!meta || !open) return
  form.name = meta.name || meta.title || ''
  form.description = meta.description || ''
  preview.value = null
  newFile.value = null
  extraPhotos.value = extraPhotoUrls(meta)
  location.value = parseMetaLocation(meta.metadata?.location, destinationId(meta))
  locationPending.value = false
  submitError.value = null

  selectedTags.value = primaryMetaTags(meta.tags)

  const { data } = await supabase.from('meta_tags').select('name').order('name')
  availableTags.value = (data ?? []).map((t) => t.name).filter(isAllowedMetaTag)
  filterSuggestions()
}, { immediate: true })

const close = () => emit('update:modelValue', false)

const filterSuggestions = () => {
  const q = tagSearch.value.trim().toLowerCase()
  const base = availableTags.value.filter(t => !selectedTags.value.includes(t))
  suggestions.value = q ? base.filter(t => t.toLowerCase().includes(q)) : base.slice(0, 8)
  activeSuggestionIndex.value = -1
}

const navigateSuggestions = (dir: number) => {
  if (!suggestions.value.length) return
  activeSuggestionIndex.value = (activeSuggestionIndex.value + dir + suggestions.value.length) % suggestions.value.length
}

const handleTabKey = (e: KeyboardEvent) => {
  if (activeSuggestionIndex.value >= 0 && suggestions.value[activeSuggestionIndex.value]) {
    e.preventDefault()
    addTag(suggestions.value[activeSuggestionIndex.value])
  } else if (suggestions.value.length) {
    e.preventDefault()
    addTag(suggestions.value[0])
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

const removeTag = (tag: string) => {
  selectedTags.value = selectedTags.value.filter(t => t !== tag)
  filterSuggestions()
  nextTick(() => tagInput.value?.focus())
}

const handleTagEnter = () => {
  if (activeSuggestionIndex.value >= 0 && suggestions.value[activeSuggestionIndex.value]) {
    addTag(suggestions.value[activeSuggestionIndex.value])
    return
  }
  if (tagSearch.value.trim()) addTag(tagSearch.value.trim())
}

const triggerFileDialog = () => fileInput.value?.click()

const setFile = (file: File | null) => {
  if (!file) return
  newFile.value = file
  preview.value = URL.createObjectURL(file)
}

const resetImage = () => {
  newFile.value = null
  if (preview.value) URL.revokeObjectURL(preview.value)
  preview.value = null
}

const onFileChange = (e: Event) => setFile((e.target as HTMLInputElement).files?.[0] || null)
const onDrop = (e: DragEvent) => setFile(e.dataTransfer?.files?.[0] || null)
const onPaste = (e: ClipboardEvent) => setFile(e.clipboardData?.files?.[0] || null)

const uploadImage = async (file: File): Promise<string> => {
  const ext = file.name.split('.').pop()
  const name = `${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from('images').upload(`public/${name}`, file)
  if (error) throw error
  return supabase.storage.from('images').getPublicUrl(`public/${name}`).data.publicUrl
}

const onSubmit = async () => {
  if (!props.meta || !form.name || !hasSingleMetaTag(selectedTags.value) || submitting.value || locationPending.value) return
  submitting.value = true
  submitError.value = null
  try {
    let imageUrl = props.meta.image_url
    if (newFile.value) {
      const file = props.meta.scoutr === true ? await encodeScoutrPhoto(newFile.value) : newFile.value
      imageUrl = await uploadImage(file)
    }

    const additional = await uploadExtraPhotos(extraPhotos.value, async file => uploadImage(props.meta?.scoutr ? await encodeScoutrPhoto(file) : file))
    const payload = {
      name: form.name,
      description: form.description,
      tags: JSON.stringify(selectedTags.value),
      image_url: imageUrl,
      metadata: { ...props.meta.metadata, additional_image_urls: additional, location: location.value },
      updated_by: authStore.user?.id,
    }
    const { data, error } = await apiUpdateMeta(props.meta.id, payload)
    if (error) throw error
    emit('meta-updated', data as Meta)
    close()
  } catch (err: any) {
    submitError.value = err?.message ?? 'Unable to save the meta.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.edit-meta-overlay {
  position: fixed;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(10px);
  padding: 24px;
  z-index: 1100;
}

.edit-meta-card {
  background: white;
  border: 2px solid black;
  width: 100%;
  max-width: 680px;
  max-height: 90vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.edit-meta-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 24px 0;
}

.edit-meta-title {
  font-size: 24px;
  font-weight: 700;
}

.edit-meta-close {
  background: none;
  border: none;
  cursor: pointer;
}

.edit-meta-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px;
}

.image-panel {
  overflow: hidden;
}

.edit-meta-fade-enter-active,
.edit-meta-fade-leave-active {
  transition: opacity 0.2s ease;
}

.edit-meta-fade-enter-from,
.edit-meta-fade-leave-to {
  opacity: 0;
}
</style>
