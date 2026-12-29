<template>
    <div class="flex items-center" :class="detail ? 'detail-actions gap-3' : 'gap-2'">
        <button v-for="action in actions" :key="action.name" type="button"
            :aria-label="action.label"
            :class="[detail ? 'size-[25px]' : 'size-6', {
                dimmed: !detail && !isMetaHovered && action.name !== 'expand',
                expanded: isMetaHovered && action.name === 'expand',
            }]"
            :disabled="action.disabled ?? false"
            :aria-disabled="action.disabled ?? false"
            @click.stop="!action.disabled && action.action()"
            class="relative flex items-center justify-center transition-opacity hover:opacity-75 cursor-pointer">
            <img :src="action.icon" alt="" class="h-full w-full" />
            <img :src="action.hoverIcon" alt="" class="hover-icon pointer-events-none absolute inset-0 h-full w-full object-contain"
                :class="{ 'edit-icon': action.name === 'edit', 'delete-icon': action.name === 'delete' }" />
        </button>
    </div>
</template>
<script setup lang="ts">
type ActionLike = {
    label: string
    action: () => void
    icon: string
    hoverIcon: string
    name: string
    disabled?: boolean
}

defineProps<{ actions: ActionLike[], isMetaHovered?: boolean, detail?: boolean }>()
</script>
<style scoped>
.hover-icon { opacity: 0; }
.edit-icon { transform: scale(1.33); }
button:is(:hover, :focus-visible, .expanded) img:first-child { opacity: 0; }
button:is(:hover, :focus-visible, .expanded) .hover-icon { opacity: 1; }

@media (prefers-reduced-motion: no-preference) {
    .detail-actions button:is(:hover, :focus-visible) .edit-icon {
        animation: write 300ms ease-out;
    }
    .detail-actions button:is(:hover, :focus-visible) .delete-icon {
        animation: lift 250ms ease-out;
    }
}

@keyframes write {
    from { transform: scale(1); }
    55% { transform: translate(2px, -2px) rotate(-8deg) scale(1.38); }
    to { transform: scale(1.33); }
}

@keyframes lift {
    50% { transform: translateY(-3px) rotate(6deg); }
}

@media (hover: hover) {
    div:not(:focus-within) .dimmed:not(:hover) { opacity: .55; }
}
</style>
