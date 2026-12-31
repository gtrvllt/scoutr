<template>
    <div class="user-menu h-full ml-auto flex content-center">
        <UPopover v-if="authStore.isLogged" v-model:open="open"
            :content="{ align: 'end', side: 'bottom', sideOffset: 8, collisionPadding: 12 }"
            :ui="{ content: 'account-panel bg-white rounded-none ring-0 border-0 shadow-xl' }">
            <UButton color="neutral" variant="ghost" class="h-full cursor-pointer px-3"
                :aria-label="authStore.username ? `Open account menu for @${authStore.username}` : 'Open account menu'">
                <template #leading>
                    <UIcon name="i-lucide-user" class="h-6 w-6" />
                </template>
            </UButton>
            <template #content>
                <div class="space-y-5 p-6 text-black">
                    <template v-if="authStore.username">
                        <form v-if="authStore.editingUsername" @submit.prevent="saveName" @keydown.esc.stop.prevent="cancelName">
                            <div class="flex items-center gap-1">
                                <input ref="nameField" v-model="candidate" aria-label="Username" autocomplete="username"
                                    :maxlength="USERNAME_MAX_LENGTH" :disabled="authStore.savingUsername"
                                    class="h-11 min-w-0 flex-1 border-b border-black text-lg font-semibold"
                                    @input="authStore.profileError = null" />
                                <button class="account-action" aria-label="Save username" :disabled="authStore.savingUsername">
                                    <UIcon name="i-lucide-check" class="size-5" />
                                </button>
                                <button type="button" class="account-action" aria-label="Cancel" :disabled="authStore.savingUsername" @click="cancelName">
                                    <UIcon name="i-lucide-x" class="size-5" />
                                </button>
                            </div>
                            <p v-if="authStore.profileError" class="mt-2 text-sm" role="alert">{{ authStore.profileError }}</p>
                        </form>
                        <div v-else class="flex items-center justify-between gap-2">
                            <strong class="min-w-0 text-xl [overflow-wrap:anywhere]">@{{ authStore.username }}</strong>
                            <button ref="editButton" class="account-action group" aria-label="Edit username" @click="editName">
                                <img :src="editIcon" class="size-5 group-hover:hidden" alt="" />
                                <img :src="hoverEditIcon" class="hidden size-5 group-hover:block" alt="" />
                            </button>
                        </div>
                        <form @submit.prevent="saveBio">
                            <label class="block text-sm font-semibold">Bio
                                <textarea v-model="bio" rows="3" maxlength="160" placeholder="A little about you…"
                                    class="mt-2 block w-full resize-y border border-neutral-300 p-3 text-base font-normal focus:border-black"
                                    :disabled="busy" />
                            </label>
                            <div class="mt-1 flex items-center justify-between text-xs text-neutral-600">
                                <span>{{ bio.length }}/160</span>
                                <button v-if="bio !== authStore.bio" :disabled="busy" class="cursor-pointer disabled:cursor-not-allowed bg-black px-4 py-2 text-sm text-white">Save bio</button>
                            </div>
                        </form>
                        <NuxtLink to="/metas?mine=1" class="flex min-h-11 items-center justify-between border-y border-neutral-200 py-3 font-semibold" @click="open = false">
                            My metas <UIcon name="i-lucide-arrow-right" class="size-5" />
                        </NuxtLink>
                        <div>
                            <h2 class="mb-3 font-semibold">Settings</h2>
                            <label class="flex cursor-pointer items-start gap-3 text-sm">
                                <input type="checkbox" class="mt-0.5 size-5 shrink-0 accent-black" :checked="authStore.mobileAdvancedTools"
                                    :disabled="busy" @change="toggleTools" />
                                <span>Advanced map tools on mobile
                                    <span class="mt-1 block text-xs text-neutral-600">Add points, circles and freehand lines on small screens.</span>
                                </span>
                            </label>
                            <div class="mt-4 flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                                <label for="profile-map-color" class="min-w-0 text-sm cursor-pointer">
                                    Map color
                                    <span class="mt-1 block text-xs text-neutral-600">Customize covered countries on the globe.</span>
                                </label>
                                <input id="profile-map-color" type="color" :value="authStore.mapColor" :disabled="busy"
                                    class="h-10 w-12 shrink-0 cursor-pointer border border-black bg-white p-1"
                                    @change="changeMapColor" />
                                <button type="button" class="cursor-pointer text-xs underline disabled:opacity-40 disabled:cursor-not-allowed"
                                    :disabled="busy || authStore.mapColor === DEFAULT_MAP_COLOR" @click="resetMapColor">Reset</button>
                            </div>
                        </div>
                    </template>
                    <button v-else-if="authStore.profileStatus === 'error'" @click="authStore.retryProfile()">Retry account setup</button>
                    <p v-else>Loading account…</p>
                    <button class="flex min-h-11 items-center gap-2 text-sm cursor-pointer" @click="authStore.logout()">
                        <UIcon name="i-lucide-log-out" class="size-5" /> Logout
                    </button>
                </div>
            </template>
        </UPopover>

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
import editIcon from '~/assets/icons/edit.svg'
import hoverEditIcon from '~/assets/icons/editing.svg'
import { USERNAME_MAX_LENGTH } from '~/lib/username'
import { DEFAULT_MAP_COLOR } from '~/lib/mapColor'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()

const openLogin = () => {
    authStore.isLoginOpen = true
}

const open = ref(false)
const candidate = ref('')
const bio = ref('')
const busy = ref(false)
const toast = useToast()
const nameField = useTemplateRef<HTMLInputElement>('nameField')
const editButton = useTemplateRef<HTMLButtonElement>('editButton')

watch(open, visible => {
    if (visible) bio.value = authStore.bio
    else if (authStore.editingUsername) authStore.stopEditingUsername()
})
watch(() => authStore.user?.id, () => { open.value = false })

async function editName() {
    candidate.value = authStore.username ?? ''
    authStore.startEditingUsername()
    await nextTick()
    nameField.value?.select()
}
async function cancelName() {
    authStore.stopEditingUsername()
    await nextTick()
    editButton.value?.focus()
}
async function saveName() {
    const saved = await authStore.saveUsername(candidate.value)
    if (saved || !open.value) await cancelName()
}
async function persist(data: Parameters<typeof authStore.savePreference>[0], successTitle: string) {
    busy.value = true
    try {
        const saved = await authStore.savePreference(data)
        if (saved) toast.add({ title: successTitle, color: 'neutral' })
        else toast.add({ title: 'Could not save changes', description: 'Please try again.', color: 'neutral' })
    } finally {
        busy.value = false
    }
}
function saveBio() {
    return persist({ scoutr_bio: bio.value }, 'Bio updated')
}
async function changeMapColor(event: Event) {
    const input = event.target as HTMLInputElement
    if (input.value !== authStore.mapColor) await persist({ scoutr_map_color: input.value }, 'Settings updated')
    input.value = authStore.mapColor
}
function resetMapColor() {
    return persist({ scoutr_map_color: DEFAULT_MAP_COLOR }, 'Settings updated')
}
async function toggleTools(event: Event) {
    const checkbox = event.target as HTMLInputElement
    await persist({ scoutr_mobile_advanced_tools: checkbox.checked }, 'Settings updated')
    checkbox.checked = authStore.mobileAdvancedTools
}
</script>

<style scoped>
.user-menu { height: 100% !important; }
:global(.account-panel) {
    width: min(360px, calc(100vw - 24px));
    max-height: min(85dvh, var(--reka-popover-content-available-height, 85dvh));
    overflow-y: auto;
}
.account-action {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    cursor: pointer;
}
</style>
