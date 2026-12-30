<template>
    <div class="scoutr-app main-content h-full" :class="{ 'page-bottom-space': route.path !== '/' }">
        <AppBar />
        <CountryList />
        <slot />
        <LoginDialog v-model:isOpen="authStore.isLoginOpen" />
        <ClientOnly><UsernameDialog /></ClientOnly>
    </div>
</template>
<script setup lang="ts">
import { useAuthStore } from '~/stores/auth';
const authStore = useAuthStore();
const route = useRoute();

</script>
<style scoped>
.main-content {
    padding-top: 70px;
}
</style>