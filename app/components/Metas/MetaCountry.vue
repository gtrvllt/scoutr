<template>
    <span class="flex items-center gap-2 text-xs text-slate-600">
        <span aria-hidden="true" class="text-sm font-bold text-black">///</span>
        <span v-if="flag" aria-hidden="true">{{ flag }}</span>
        <span class="text-[10px] uppercase tracking-[0.3em]">{{ name }}</span>
    </span>
</template>

<script setup lang="ts">
const props = defineProps<{ code: string }>()
const code = computed(() => props.code.trim().toUpperCase())
const flag = computed(() => /^[A-Z]{2}$/.test(code.value)
    ? String.fromCodePoint(...Array.from(code.value, letter => 127397 + letter.charCodeAt(0)))
    : null)
const name = computed(() => flag.value && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' }).of(code.value) || code.value
    : code.value)
</script>
