<template>
    <span v-if="label" class="block text-xs leading-relaxed text-neutral-600 wrap-anywhere">{{ label }}</span>
</template>

<script setup lang="ts">
import type { Meta } from '~/types/meta'
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ meta: Meta }>()
const authStore = useAuthStore()
const uid = computed(() => props.meta.user_id)
const publicName = computed(() => {
    if (!uid.value) return null
    if (authStore.user?.id === uid.value && authStore.username) return authStore.username
    return authStore.publicAuthors[uid.value] ?? null
})
const label = computed(() => props.meta.scoutr ? 'By Scoutr' : publicName.value ? `By @${publicName.value}` : 'Community meta')

watch([uid, () => props.meta.scoutr], ([id, approved]) => {
    if (id && !approved) void authStore.loadPublicAuthor(id)
}, { immediate: true })
</script>
