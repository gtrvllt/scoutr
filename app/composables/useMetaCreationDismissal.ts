import { onMounted, onBeforeUnmount } from 'vue'

/** Close an open inline creation form, without intercepting its own controls. */
export function useMetaCreationDismissal(
  enabled: () => boolean,
  inside: () => (HTMLElement | null)[],
  dismiss: () => void,
) {
  const onClick = (event: MouseEvent) => {
    if (!enabled()) return
    const elements = inside().filter((element): element is HTMLElement => !!element)
    if (!elements.length || elements.some(element => event.composedPath().includes(element))) return
    dismiss()
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !enabled()) return
    // Let any higher-level modal handle its own Escape key first.
    if (document.querySelector('dialog[open], [role="dialog"][data-state="open"]')) return
    event.preventDefault()
    dismiss()
  }
  onMounted(() => {
    document.addEventListener('click', onClick, true)
    document.addEventListener('keydown', onKeyDown)
  })
  onBeforeUnmount(() => {
    document.removeEventListener('click', onClick, true)
    document.removeEventListener('keydown', onKeyDown)
  })
}
