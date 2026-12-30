<template>
    <UModal v-model:open="open" :modal="true" aria-labelledby="login-dialog-title">
        <template #header>
            <div class="flex items-center justify-between w-full">
                <span id="login-dialog-title" class="sr-only">Sign in</span>
                <h2 class="text-2xl font-bold">Sign in</h2>
                <button @click="onclose" aria-label="Close" class="grid size-11 place-items-center hover:bg-black hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </template>

        <template #body>
            <div class="flex flex-col items-center gap-3 py-6">
                <button
                    @click="authStore.loginWithProvider('google')"
                    :disabled="authStore.loading"
                    class="flex items-center gap-3 px-6 py-3 border border-black font-semibold text-base hover:bg-black hover:text-white transition-colors w-full justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" class="w-5 h-5 flex-shrink-0">
                        <path fill="currentColor" d="M44.5 20H24v8.5h11.8C34.7 33.9 29.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21c10.5 0 20-7.6 20-21 0-1.4-.1-2.7-.5-4z"/>
                    </svg>
                    Continue with Google
                </button>
                <button
                    @click="authStore.loginWithProvider('github')"
                    :disabled="authStore.loading"
                    class="flex items-center gap-3 px-6 py-3 border border-black font-semibold text-base hover:bg-black hover:text-white transition-colors w-full justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="w-5 h-5 flex-shrink-0" aria-hidden="true">
                        <path fill="currentColor" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.68.08-.68 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.64 1.23 3.28.94.1-.73.39-1.23.71-1.51-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.09 1.15a10.77 10.77 0 0 1 5.63 0c2.14-1.45 3.08-1.15 3.08-1.15.62 1.55.23 2.69.11 2.98.73.79 1.16 1.79 1.16 3.02 0 4.32-2.64 5.27-5.15 5.55.4.35.76 1.04.76 2.1v3.08c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
                    </svg>
                    Continue with GitHub
                </button>
                <div v-if="authStore.error" role="alert" class="text-black text-sm text-center">{{ authStore.error }}</div>
            </div>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ isOpen: boolean }>()
const emit = defineEmits<{ (e: 'update:isOpen', value: boolean): void }>()

const authStore = useAuthStore()

const open = computed({
    get: () => props.isOpen,
    set: (v: boolean) => emit('update:isOpen', v),
})

const onclose = () => {
    authStore.isLoginOpen = false
}

</script>
