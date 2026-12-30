<template>
    <div class="user-menu h-full ml-auto flex content-center">
        <UDropdownMenu v-if="authStore.isLogged" :items="loggedItems"
            :content="{ align: 'end', side: 'bottom', sideOffset: 0 }"
            :ui="{ content: 'bg-white p-[12px] border-2 border-black' }">
            <UButton color="neutral" variant="ghost" class="h-full cursor-pointer px-3"
                :aria-label="authStore.username ? `Open account menu for @${authStore.username}` : 'Open account menu'">
                <template #leading>
                    <UIcon name="i-lucide-user" class="h-6 w-6" />
                </template>
            </UButton>
        </UDropdownMenu>

        <div v-else class="content-center">
            <UButton variant="ghost" class="h-full cursor-pointer" color="neutral" @click="openLogin" aria-label="Sign in">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <circle cx="12" cy="7" r="4" /><path d="M4 22v-3a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v3" />
                </svg>
            </UButton>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()

const openLogin = () => {
    authStore.isLoginOpen = true
}

const loggedItems = computed<DropdownMenuItem[]>(() => {
    const items: DropdownMenuItem[] = []
    if (authStore.username) {
        items.push({ label: `@${authStore.username}`, type: 'label' })
        items.push({ label: 'Edit username', icon: 'i-lucide-pencil', onSelect: () => { authStore.startEditingUsername() } })
    } else if (authStore.profileStatus === 'loading') {
        items.push({ label: 'Loading account…', type: 'label' })
    } else if (authStore.profileStatus === 'error') {
        items.push({ label: 'Account setup unavailable', type: 'label' })
        items.push({ label: 'Retry account setup', icon: 'i-lucide-refresh-cw', onSelect: () => { void authStore.retryProfile() } })
    }
    items.push({ label: 'Logout', icon: 'i-lucide-log-out', onSelect: () => { void authStore.logout() } })
    return items
})
</script>

<style scoped>
.user-menu {
    height: 100% !important;
}
</style>