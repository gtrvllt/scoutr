<template>
  <details class="meta-premium-options">
    <summary class="flex cursor-pointer items-center gap-2 py-2 text-sm font-semibold">
      Premium
      <UIcon name="i-lucide-chevron-down" class="premium-chevron size-4" />
      <span v-if="pending" class="text-xs font-normal text-neutral-600">Finish the location before saving</span>
    </summary>
    <div class="premium-options-grid mt-2">
      <slot />
    </div>
  </details>
</template>

<script setup lang="ts">
defineProps<{ pending?: boolean }>()
</script>

<style scoped>
.meta-premium-options { container-type: inline-size; }
summary { list-style: none; }
summary::-webkit-details-marker { display: none; }
.premium-chevron { transition: transform 150ms ease; }
details[open] .premium-chevron { transform: rotate(180deg); }
.premium-options-grid { display: grid; grid-template-columns: minmax(0, 1fr); align-items: start; gap: 16px; }
@container (min-width: 500px) {
  .premium-options-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
</style>
