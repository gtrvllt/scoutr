<template>
    <div class="home-page">
        <MapClientWrapper />
    </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.home-page { height: calc(100dvh - 70px); background: #fbfefe; }
:global(.scoutr-app:has(.home-page) .country-list-panel) { background: white; box-shadow: none; }
</style>
