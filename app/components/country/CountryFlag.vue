<template>
  <img v-if="valid && failedCode !== code" :src="`https://flagsapi.com/${code}/flat/64.png`"
    alt="" aria-hidden="true" @error="failedCode = code" />
  <span v-else aria-hidden="true">{{ emoji }}</span>
</template>

<script setup lang="ts">
const props = defineProps<{ code: string }>()
const failedCode = ref('')
const valid = computed(() => /^[A-Z]{2}$/.test(props.code))
const emoji = computed(() => valid.value
  ? String.fromCodePoint(...[...props.code].map(char => 127397 + char.charCodeAt(0)))
  : '')
</script>
