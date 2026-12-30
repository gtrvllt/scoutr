<template>
  <component :is="$slots.default ? 'div' : 'p'" :class="{ 'contents': $slots.default }">
    <span>{{ description }}</span>
    <slot />
    <a v-if="credited" :href="`/terms-of-use#meta-${meta.id}`" target="_blank" rel="noopener"
      class="text-xs underline underline-offset-2" @click.stop>Credits ↗</a>
  </component>
</template>

<script setup lang="ts">
import type { Meta } from '~/types/meta'
import credits from '~/data/metaCredits.json'
import { readMetaCredit } from '~/lib/metaCredit'

const props = defineProps<{ meta: Meta }>()
const credited = computed(() => props.meta.scoutr && (Boolean(readMetaCredit(props.meta)) || credits.some(item => item.id === props.meta.id)))
const description = computed(() => {
  const text = props.meta.description ?? ''
  return credited.value ? text.split('\n\nPhoto: ')[0]?.trimEnd() : text
})
</script>
