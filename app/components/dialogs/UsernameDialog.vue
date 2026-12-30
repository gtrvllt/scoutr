<template>
    <UModal :open="authStore.isUsernameDialogOpen" :dismissible="canDismiss" :close="canDismiss"
        :title="title" description="This name will appear publicly on the community metas you create. Your Google name and email stay private."
        :ui="{ title: 'text-2xl font-bold', description: 'text-sm leading-relaxed text-neutral-700' }" @update:open="onOpenChange">
        <template #body>
            <form class="space-y-5" @submit.prevent="save">
                <div class="space-y-2">
                    <label class="block font-medium" for="scoutr-username">Username</label>
                    <div class="flex items-center border border-black focus-within:ring-2 focus-within:ring-black">
                        <span class="pl-3 flex items-center shrink-0" aria-hidden="true"><img src="/username-mark.svg" alt="" class="size-5" /></span>
                        <input id="scoutr-username" v-model.trim="candidate" type="text" autocomplete="username"
                            class="min-w-0 flex-1 p-3 outline-none" :maxlength="USERNAME_MAX_LENGTH" required
                            aria-describedby="username-help username-error" :aria-invalid="!!shownError"
                            :disabled="authStore.savingUsername" />
                    </div>
                    <p id="username-help" class="text-xs text-neutral-600">3–24 letters, numbers or underscores. Your username must be unique.</p>
                    <p id="username-error" role="alert" class="text-sm font-medium">{{ shownError }}</p>
                </div>
                <button type="submit" :disabled="authStore.savingUsername"
                    class="min-h-11 w-full border border-black bg-black px-4 py-3 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50">
                    {{ authStore.savingUsername ? 'Saving…' : authStore.editingUsername ? 'Save changes' : 'Continue' }}
                </button>
                <button v-if="authStore.editingUsername" type="button" class="block min-h-11 mx-auto px-3 text-sm underline" :disabled="authStore.savingUsername" @click="authStore.stopEditingUsername()">Cancel</button>
                <button v-else type="button" class="block min-h-11 mx-auto px-3 text-sm underline" :disabled="authStore.savingUsername" @click="authStore.logout()">Sign out</button>
                <p v-if="authStore.error" role="alert" class="text-sm">{{ authStore.error }}</p>
            </form>
        </template>
    </UModal>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { USERNAME_MAX_LENGTH, validateUsername } from '~/lib/username'

const authStore = useAuthStore()
const candidate = ref('')
const submitted = ref(false)
const title = computed(() => authStore.editingUsername ? 'Edit username' : 'Choose your username')
const canDismiss = computed(() => authStore.editingUsername && !authStore.savingUsername)
const shownError = computed(() => authStore.profileError || (submitted.value ? validateUsername(candidate.value) : null))

watch(() => authStore.isUsernameDialogOpen, open => {
    if (!open) return
    candidate.value = authStore.editingUsername ? authStore.username ?? '' : ''
    submitted.value = false
}, { immediate: true })

function onOpenChange(open: boolean) {
    if (!open && canDismiss.value) authStore.stopEditingUsername()
}

watch(candidate, () => {
    if (authStore.profileError) authStore.profileError = null
})

async function save() {
    submitted.value = true
    if (validateUsername(candidate.value)) return
    await authStore.saveUsername(candidate.value)
}
</script>
