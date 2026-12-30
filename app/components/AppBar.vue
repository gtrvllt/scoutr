<template>
    <nav :class="{ 'menu-visible': burgerMenuOpen || menuClosing }" @keydown.esc="burgerMenuOpen = false" class="app-bar h-[70px] w-full flex items-center px-4 relative overflow-hidden">

        <div class="flex items-center h-full z-50 min-w-0 flex-1 transition-all duration-500">

            <div ref="menuPanel" id="header-menu" :inert="!burgerMenuOpen" class="menu-actions flex items-center justify-center gap-6 overflow-hidden transition-all duration-500 ease-in-out h-full bg-white"
                :class="burgerMenuOpen ? 'flex-1 opacity-100 px-8' : 'w-0 opacity-1 px-0'">
                <NuxtLink to="/newsletter"
                    class="text-base whitespace-nowrap h-full items-center flex hover:bg-black hover:text-white px-4">
                    Newsletter</NuxtLink>
                <NuxtLink to="/about-us"
                    class="text-base whitespace-nowrap h-full items-center flex hover:bg-black hover:text-white px-4">
                    About us</NuxtLink>
                <!-- <NuxtLink to="/donate"
                    class="text-base whitespace-nowrap h-full items-center flex hover:bg-black hover:text-white px-4">
                    Donate</NuxtLink> -->
                <NuxtLink to="/terms-of-use"
                    class="text-base whitespace-nowrap h-full items-center flex hover:bg-black hover:text-white px-4">
                    Terms of use</NuxtLink>
            </div>

            <NuxtLink to="/" class="scoutr-logo inline-flex items-center transition-all duration-500 "
                :class="burgerMenuOpen ? 'ml-0 pr-4' : 'ml-4'">
                <img src="/logo.svg" alt="Logo" class="h-10 w-auto" />
            </NuxtLink>
        </div>

        <div class="main-actions absolute inset-0 flex items-center justify-center z-10 pointer-events-none" :style="{zIndex: burgerMenuOpen ? 0 : 100}">
            <NuxtLink
                to="/metas"
                class="pointer-events-auto px-8 py-1 transition-colors h-full flex items-center"
                :class="route.path === '/metas' ? 'bg-black text-white' : ''"
            >All metas</NuxtLink>
            <NuxtLink
                to="/quizz"
                class="pointer-events-auto px-8 py-1 transition-colors h-full flex items-center"
                :class="route.path === '/quizz' ? 'bg-black text-white' : ''"
            >Scout</NuxtLink>
        </div>

        <div class="header-account-actions z-[110] shrink-0 pl-4 h-full flex items-center">
            <ClientOnly>
                <FeedbackDialog v-if="authStore.isLogged" />
                <UserMenu />
            </ClientOnly>
        </div>

        <button :aria-expanded="burgerMenuOpen" aria-controls="header-menu" @click="burgerMenuOpen = !burgerMenuOpen"
            class="z-[70] shrink-0 p-2 relative cursor-pointer focus:outline-none">
            <img v-if="burgerMenuOpen" :src="closeIcon" alt="Menu" class="h-6 w-6" />
            <template v-else>
                <img :src="burgerIcon" alt="Menu" class="burger-default h-6 w-6" />
                <img :src="burgerHoverIcon" alt="" class="burger-hover absolute h-6 w-6" />
            </template>
        </button>
    </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '~/stores/auth'
import burgerIcon from '@/assets/icons/burger.svg'
import burgerHoverIcon from '@/assets/icons/burger2.svg'
import closeIcon from '@/assets/icons/close.svg'

const authStore = useAuthStore()
const burgerMenuOpen = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { burgerMenuOpen.value = false })
const menuPanel = ref<HTMLElement | null>(null)
const menuClosing = ref(false)

watch(burgerMenuOpen, async (open, _, onCleanup) => {
    menuClosing.value = !open
    if (open) return

    let cancelled = false
    onCleanup(() => { cancelled = true })
    await nextTick()
    if (cancelled) return
    // Wait for the actual clip or width transitions. Reduced motion has none.
    const transitions = menuPanel.value?.getAnimations() ?? []
    await Promise.allSettled(transitions.map(animation => animation.finished))
    if (!cancelled) menuClosing.value = false
})
</script>

<style scoped>
.app-bar {
    z-index: 100;
    background-color: white !important;
    font-size: 25px;
    font-weight: 600;
    background-color: transparent;
    position: fixed;
    top: 0;
    border-bottom: 1px solid #e5e7eb;
}

/* Keep the transition on the persistent layout header, including route changes. */
@media (prefers-reduced-motion: no-preference) {
    .app-bar:not(.menu-visible) {
        transition: background-color 320ms ease, color 320ms ease, border-color 320ms ease,
            padding-inline 320ms ease, font-size 320ms ease;
    }
    .app-bar:not(.menu-visible) img {
        transition: filter 320ms ease;
    }
    .app-bar:not(.menu-visible) .main-actions {
        transition: gap 320ms ease;
    }
}

.app-bar .main-actions a:not([aria-current="page"]):is(:hover, :focus-visible),
.app-bar :deep(.user-menu button:is(:hover, :focus-visible)) {
    background-color: var(--header-hover-bg, black);
    color: var(--header-hover-text, white);
    border-radius: 0;
}

/* The icon artwork and links share the same clickable cursor. */
.app-bar :deep(a[href]),
.app-bar :deep(button:not(:disabled)) {
    cursor: pointer;
}

/* Burger and close icon inherit the header contrast without a hover fill. */
.app-bar :deep(.user-menu button), .app-bar > button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
}
.app-bar > button {
    background: transparent;
}
.burger-hover,
.app-bar > button:is(:hover, :focus-visible) .burger-default { opacity: 0; }
.app-bar > button:is(:hover, :focus-visible) .burger-hover { opacity: 1; }

.app-bar :deep(:is(a, button):focus-visible) {
    outline: 2px solid currentColor;
    outline-offset: -4px;
}

.menu-actions {
    background: white;
}

.menu-actions a[aria-current="page"] {
    background: black;
    color: white;
}


.scoutr-logo {
    font-size: 25px;
    font-weight: 600;
    color: #000;
}

/* On s'assure que la transition est fluide pour le changement de largeur */
.transition-all {
    transition-property: all;
    transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
}

@media (max-width: 900px) {
    .app-bar { font-size: 13px; padding-inline: 6px; }
    .header-account-actions { padding-left: 0; }
    .scoutr-logo { margin: 0; padding: 0; max-width: 100%; }
    .scoutr-logo img { width: 23vw; height: auto; }
    .main-actions { position: static; flex-shrink: 0; height: 100%; }
    .main-actions a { padding-inline: 6px; }
    .app-bar :deep(.user-menu button) { padding-inline: 5px; font-size: 12px; }
    .app-bar { overflow: visible; }
    .menu-actions {
        width: 100%;
        opacity: 1;
        clip-path: inset(0 0 100%);
        transition: clip-path 260ms cubic-bezier(.4, 0, .2, 1);
        position: absolute;
        inset: 100% 0 auto;
        display: grid;
        grid-template-columns: max-content;
        justify-content: center;
        gap: 4px;
        height: auto;
        max-height: calc(100dvh - 70px);
        overflow-y: auto;
        padding: 12px;
        color: black;
    }
    .menu-actions.opacity-100 { clip-path: inset(0); }
    .menu-actions a {
        min-height: 44px;
        justify-content: flex-start;
    }
}
@media (prefers-reduced-motion: reduce) {
    .app-bar .transition-all { transition: none; }
}
</style>
