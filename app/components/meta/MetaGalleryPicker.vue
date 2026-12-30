<template>
  <div class="space-y-2" @dragover.prevent @drop.prevent.stop="choose($event.dataTransfer?.files)">
    <div class="flex items-center justify-between gap-2">
      <span class="text-sm font-semibold">Additional photos <span class="font-normal text-neutral-500">(optional)</span></span>
      <span class="text-xs text-neutral-500">{{ modelValue.length + 1 }}/{{ MAX_EXTRA_PHOTOS + 1 }}</span>
    </div>
    <div v-if="modelValue.length" class="grid grid-cols-3 gap-2 sm:grid-cols-4">
      <div v-for="(photo, index) in modelValue" :key="keyFor(photo)" class="relative aspect-square border border-neutral-300">
        <img :src="urlFor(photo)" :alt="`Additional photo ${index + 1}`" class="h-full w-full object-contain" />
        <button type="button" class="absolute right-0 top-0 bg-white border border-black size-8 cursor-pointer"
          :aria-label="`Remove photo ${index + 1}`" @click="remove(index)">×</button>
      </div>
    </div>
    <input ref="input" type="file" accept="image/*" multiple class="hidden" @change="onChange" />
    <button type="button" class="w-full border border-dashed border-neutral-400 px-3 py-3 text-sm hover:border-black disabled:opacity-50 cursor-pointer"
      :disabled="modelValue.length >= MAX_EXTRA_PHOTOS" @click="input?.click()">+ Add photos</button>
    <p v-if="error" role="alert" class="text-xs text-neutral-700">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { MAX_EXTRA_PHOTOS, type ExtraPhoto } from '~/lib/metaMedia'
const props = defineProps<{ modelValue: ExtraPhoto[] }>()
const emit = defineEmits<{ 'update:modelValue': [photos: ExtraPhoto[]] }>()
const input = ref<HTMLInputElement | null>(null)
const error = ref('')
const urls = new Map<File, string>()
function urlFor(photo: ExtraPhoto) {
  if (typeof photo === 'string') return photo
  let url = urls.get(photo)
  if (!url) { url = URL.createObjectURL(photo); urls.set(photo, url) }
  return url
}
const keyFor = urlFor
function choose(files?: FileList | null) {
  if (!files) return
  const selected = Array.from(files)
  const valid = selected.filter(file => file.type.startsWith('image/'))
  const slots = MAX_EXTRA_PHOTOS - props.modelValue.length
  error.value = valid.length !== selected.length ? 'Only image files are supported.' :
    valid.length > slots ? 'You can add up to 10 photos in total.' : ''
  emit('update:modelValue', [...props.modelValue, ...valid.slice(0, slots)])
}
function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  choose(target.files)
  target.value = ''
}
function remove(index: number) {
  emit('update:modelValue', props.modelValue.filter((_, i) => i !== index))
}
watch(() => props.modelValue, photos => {
  for (const [file, url] of urls) {
    if (!photos.includes(file)) { URL.revokeObjectURL(url); urls.delete(file) }
  }
})
onBeforeUnmount(() => { for (const url of urls.values()) URL.revokeObjectURL(url) })
</script>
