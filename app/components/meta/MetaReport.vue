<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" @click.stop aria-live="polite">
    <button v-if="status === 'guest'" type="button" class="inline-flex cursor-pointer items-center gap-1 underline underline-offset-4" @click="signIn">
      <UIcon name="i-lucide-flag" aria-hidden="true" /> Sign in to report
    </button>
    <span v-else-if="status === 'reported'">Report submitted</span>
    <template v-else>
      <span v-if="status === 'checkError'">Could not check your report.</span>
      <span v-if="status === 'countError'">Report submitted.</span>
      <button v-if="status !== 'countError'" type="button" class="inline-flex items-center gap-1 underline underline-offset-4 enabled:cursor-pointer"
        :disabled="status === 'checking' || status === 'saving'" @click="openReport">
        <UIcon name="i-lucide-flag" aria-hidden="true" />
        {{ status === 'checking' ? 'Checking…' : status === 'saving' ? 'Sending…' : status === 'checkError' ? 'Retry' : 'Report' }}
      </button>
    </template>
    <dialog ref="dialog" class="report-dialog" aria-label="Report meta" @keydown.stop @cancel.prevent="closeReport">
      <form class="flex flex-col gap-4" @submit.prevent="send">
        <div class="flex items-center justify-between gap-4">
          <h2 class="text-xl font-semibold">Report meta</h2>
          <button type="button" class="cursor-pointer p-1" aria-label="Close report" :disabled="status === 'saving'" @click="closeReport">
            <UIcon name="i-lucide-x" class="size-5" />
          </button>
        </div>
        <p class="text-sm text-neutral-500">Why are you reporting this meta?</p>
        <fieldset class="flex flex-col gap-2">
          <legend class="sr-only">Report reason</legend>
          <label v-for="option in reasons" :key="option.value" class="flex cursor-pointer items-center gap-3 border border-neutral-300 px-3 py-2 hover:border-black">
            <input v-model="reason" type="radio" name="report-reason" :value="option.value" class="accent-black" required />
            <span>{{ option.label }}</span>
          </label>
        </fieldset>
        <label class="flex flex-col gap-1 text-sm">
          Additional details (optional)
          <textarea v-model="comment" rows="3" maxlength="500" placeholder="Tell us more…" class="w-full border border-neutral-300 p-2 text-sm" />
        </label>
        <p v-if="status === 'saveError'" role="alert" class="text-sm">Could not submit report. Please try again.</p>
        <div class="flex justify-end gap-2">
          <button type="button" class="cursor-pointer border border-black px-4 py-2" :disabled="status === 'saving'" @click="closeReport">Cancel</button>
          <button type="submit" class="cursor-pointer bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-40" :disabled="!reason || status === 'saving'">
            {{ status === 'saving' ? 'Sending…' : 'Submit report' }}
          </button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import type { Meta } from '~/types/meta'
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ meta: Meta }>()
const auth = useAuthStore()
const emit = defineEmits<{ 'sign-in': [] }>()
function signIn() {
  emit('sign-in')
  auth.isLoginOpen = true
}
const { status, submit } = useMetaReport(() => props.meta, () => auth.user?.id)
const reasons = [
  { value: 'outdated', label: 'Outdated' },
  { value: 'incorrect', label: 'Incorrect information' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'hate_harassment', label: 'Hate or harassment' },
  { value: 'spam', label: 'Spam or advertising' },
  { value: 'copyright', label: 'Copyright or privacy issue' },
  { value: 'other', label: 'Other' },
] as const
const dialog = ref<HTMLDialogElement | null>(null)
const reason = ref('')
const comment = ref('')

async function openReport() {
  if (status.value === 'checkError') {
    await submit('', null)
    return
  }
  if (status.value !== 'ready' && status.value !== 'saveError') return
  reason.value = ''
  comment.value = ''
  if (!dialog.value?.open) dialog.value?.showModal()
}
function closeReport() {
  if (status.value !== 'saving') dialog.value?.close()
}
async function send() {
  if (!reason.value) return
  await submit(reason.value, comment.value.trim() || null)
  if (status.value === 'reported' || status.value === 'countError') dialog.value?.close()
}
watch(() => [props.meta.id, auth.user?.id], () => dialog.value?.close())
</script>

<style scoped>
.report-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(440px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  border: 1px solid black;
  background: white;
  color: black;
  padding: 24px;
}
.report-dialog::backdrop { background: rgb(0 0 0 / .55); }
</style>
