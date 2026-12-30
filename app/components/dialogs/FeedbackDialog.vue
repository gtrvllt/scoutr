<template>
  <div class="feedback-control h-full flex items-center">
    <button type="button" class="feedback-trigger flex h-full shrink-0 items-center justify-center gap-2 px-3 text-sm font-medium cursor-pointer"
      aria-label="Give your feedback" title="Give your feedback" @click="open">
      <UIcon name="i-lucide-message-square" class="size-5 shrink-0" aria-hidden="true" />
      <span class="feedback-label whitespace-nowrap">Give your feedback</span>
    </button>
    <dialog ref="dialog" class="feedback-dialog" aria-label="Give your feedback" @keydown.stop @cancel.prevent="close">
      <div class="flex items-center justify-between gap-4">
        <h2 class="text-xl font-semibold">Give your feedback</h2>
        <button type="button" aria-label="Close feedback" class="cursor-pointer p-2" :disabled="saving" @click="close">
          <UIcon name="i-lucide-x" class="size-5" />
        </button>
      </div>
      <template v-if="sent">
        <p class="my-8 text-base">Thank you for helping us improve Scoutr!</p>
        <button type="button" class="w-full cursor-pointer bg-black px-4 py-3 text-white" @click="close">Done</button>
      </template>
      <form v-else class="flex flex-col gap-5" @submit.prevent="submit">
        <div class="space-y-2 text-sm text-neutral-600">
          <p class="flex items-start gap-2"><UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-4 shrink-0 text-black" aria-hidden="true" /><span>Scoutr is still in development, with plenty of updates on the way!</span></p>
          <p class="flex items-start gap-2"><UIcon name="i-lucide-triangle-alert" class="mt-0.5 size-4 shrink-0 text-black" aria-hidden="true" /><span>Desktop is our priority for this first version, so the mobile experience is still a work in progress.</span></p>
        </div>
        <section v-for="rating in ratings" :key="rating.key" class="flex flex-col gap-2">
          <div class="flex items-center justify-between gap-2">
            <label :for="'feedback-'+rating.key" class="font-semibold">{{ rating.label }}</label>
            <output :for="'feedback-'+rating.key" class="font-semibold tabular-nums">{{ rating.value }} / 10</output>
          </div>
          <input :id="'feedback-'+rating.key" v-model.number="rating.value" type="range" min="1" max="10" step="1" class="w-full cursor-pointer accent-black" />
          <textarea v-model="rating.comment" :aria-label="rating.label+' feedback (optional)'" rows="2" maxlength="1000"
            class="feedback-textarea" placeholder="Your thoughts (optional)" />
        </section>
        <label class="flex flex-col gap-2 font-semibold">Suggestions
          <textarea v-model="suggestions" class="feedback-textarea font-normal" rows="3" maxlength="2000" placeholder="What would you like to see in Scoutr? (optional)" />
        </label>
        <p v-if="error" role="alert" class="text-sm">{{ error }}</p>
        <button type="submit" class="w-full cursor-pointer bg-black px-4 py-3 text-white disabled:opacity-50" :disabled="saving">
          {{ saving ? 'Sending…' : 'Submit feedback' }}
        </button>
      </form>
    </dialog>
  </div>
</template>

<script setup lang="ts">
import { useSupabaseClient } from '~/lib/supabase.client'
const dialog = ref<HTMLDialogElement | null>(null)
const ratings = reactive([
  { key: 'overall', label: 'Overall experience', value: 5, comment: '' },
  { key: 'ui', label: 'UI · Visual design', value: 5, comment: '' },
  { key: 'ux', label: 'UX · Ease of use', value: 5, comment: '' },
])
const suggestions = ref('')
const error = ref('')
const saving = ref(false)
const sent = ref(false)
const supabase = useSupabaseClient()

function open() {
  sent.value = false
  error.value = ''
  if (!dialog.value?.open) dialog.value?.showModal()
}
function close() {
  if (!saving.value) dialog.value?.close()
}
async function submit() {
  if (saving.value) return
  const [overall, ui, ux] = ratings
  if (!overall || !ui || !ux) return
  saving.value = true
  error.value = ''
  try {
    const { error: err } = await supabase.from('site_feedback').insert({
      overall_rating: overall.value, ui_rating: ui.value, ux_rating: ux.value,
      overall_comment: overall.comment.trim() || null,
      ui_comment: ui.comment.trim() || null,
      ux_comment: ux.comment.trim() || null,
      suggestions: suggestions.value.trim() || null,
    })
    if (err) throw err
    sent.value = true
    ratings.forEach(rating => { rating.value = 5; rating.comment = '' })
    suggestions.value = ''
  } catch {
    error.value = 'Could not send your feedback. Please try again.'
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.feedback-trigger:is(:hover, :focus-visible) {
  background: var(--header-hover-bg, black);
  color: var(--header-hover-text, white);
}
.feedback-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  width: min(780px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  background: white;
  color: black;
  border: 1px solid black;
  padding: clamp(16px, 3vw, 28px);
  font-size: 15px;
  font-weight: 400;
  box-shadow: 0 8px 36px rgb(0 0 0 / 15%);
}
.feedback-dialog::backdrop { background: rgb(0 0 0 / 55%); backdrop-filter: blur(2px); }
.feedback-textarea {
  width: 100%;
  resize: vertical;
  border: 1px solid #d4d4d4;
  padding: 8px 10px;
  line-height: 1.4;
  font-size: 13px;
}
.feedback-textarea:focus { outline: none; border-color: black; background: #f5f5f5; }
@media (max-width: 1150px) { .feedback-label { display: none; } }
@media (max-width: 900px) { .feedback-trigger { padding-inline: 5px; min-width: 36px; } }
</style>
