<template>
  <div class="selected-meta-tag flex h-10 w-full min-w-0 items-center justify-between gap-2 bg-black pl-4 text-white">
    <span class="min-w-0 truncate text-xs font-medium uppercase tracking-[0.3em]" :title="tag">{{ tag }}</span>
    <button type="button" class="flex h-full w-10 shrink-0 cursor-pointer items-center justify-center hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-4"
      :aria-label="'Remove tag '+tag" @click="emit('remove')">
      <UIcon name="i-lucide-x" class="size-5" aria-hidden="true" />
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ tag: string }>()
const emit = defineEmits<{ remove: [] }>()
</script>
