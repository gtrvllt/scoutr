<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" aria-live="polite">
    <button v-if="status === 'guest'" class="underline" @click="auth.isLoginOpen = true">Sign in to report as outdated</button>
    <span v-else-if="status === 'reported'">Already reported as outdated</span>
    <template v-else>
      <span v-if="status === 'checkError'">Could not check your report.</span>
      <span v-if="status === 'saveError'">Could not submit report.</span>
      <span v-if="status === 'countError'">Report recorded. Count unavailable.</span>
      <button type="button" class="inline-flex items-center gap-1 underline underline-offset-4 enabled:cursor-pointer"
        :disabled="status === 'checking' || status === 'saving'" @click="emit('report')">
        <UIcon name="i-lucide-flag" aria-hidden="true" />
        {{ status === 'checking' ? 'Checking…' : status === 'saving' ? 'Saving…' :
          status === 'countError' ? 'Refresh count' : status === 'checkError' ? 'Retry' : 'Report as outdated' }}
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
const auth = useAuthStore()
import type { useOutdatedReport } from '~/composables/useOutdatedReport'

defineProps<{ status: ReturnType<typeof useOutdatedReport>['status']['value'] }>()
const emit = defineEmits<{ report: [] }>()
</script>
