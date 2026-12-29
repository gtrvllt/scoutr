// Keep the full photo in the DOM. Only the frame clips it, so even at 1×
// the parts outside the initial cover crop are reachable.
export function useQuizZoom(overlay?: Readonly<Ref<HTMLElement | null>>) {
  let coveredBottom = 0
  let minScale = 1
  const scale = ref(1)
  const x = ref(0)
  const y = ref(0)
  const dragging = ref(false)
  let press: { id: number; image: HTMLElement; x: number; y: number; tx: number; ty: number } | null = null

  const photo = shallowRef<HTMLImageElement | null>(null)
  // Rendered photo dimensions and offsets in units of the frame.
  const width = ref(1)
  const height = ref(1)

  function measure() {
    const image = photo.value
    const frame = image?.parentElement
    if (!image?.naturalWidth || !image.naturalHeight || !frame?.clientWidth || !frame.clientHeight) return
    const fitted = scale.value < 1 && scale.value === minScale
    const pinned = coveredBottom > 0 && y.value === minY()
    const panel = overlay?.value
    const rect = frame.getBoundingClientRect()
    coveredBottom = panel && rect.height
      ? Math.max(0, Math.min(1, (rect.bottom - panel.getBoundingClientRect().top) / rect.height))
      : 0
    const ratio = (image.naturalWidth / image.naturalHeight) / (frame.clientWidth / frame.clientHeight)
    width.value = Math.max(1, ratio)
    height.value = Math.max(1, 1 / ratio)
    minScale = overlay
      ? (panel && coveredBottom < 1 ? (1 - coveredBottom) / height.value : 1)
      : 1 / Math.max(width.value, height.value)
    scale.value = fitted ? minScale : Math.max(minScale, scale.value)
    move(x.value, pinned ? minY() : y.value)
  }

  watch([photo, () => overlay?.value], ([image, panel], _, onCleanup) => {
    if (!image?.parentElement) return
    const observer = new ResizeObserver(measure)
    observer.observe(image.parentElement)
    if (panel) observer.observe(panel)
    onCleanup(() => observer.disconnect())
    measure()
  }, { flush: 'post' })

  const style = computed(() => ({
    width: width.value * 100 + '%',
    height: height.value * 100 + '%',
    transform: `translate(${x.value / width.value * 100}%, ${y.value / height.value * 100}%) scale(${scale.value})`,
    cursor: dragging.value ? 'grabbing' : scale.value > 1 ? 'grab' : 'zoom-in',
    transition: dragging.value ? 'none' : 'transform 150ms ease',
    touchAction: 'none',
  }))

  // Lift the last pixel of the photo just above the answers.
  function minY() {
    return -(height.value * scale.value - 1) / 2 - coveredBottom
  }

  function move(tx: number, ty: number) {
    const limitX = Math.max(0, (width.value * scale.value - 1) / 2)
    const limitY = (height.value * scale.value - 1) / 2
    x.value = Math.max(-limitX, Math.min(limitX, tx))
    y.value = !overlay && limitY < 0 ? 0 : Math.max(minY(), Math.min(limitY, ty))
  }

  function zoom(event: MouseEvent, factor: number) {
    const frame = photo.value?.parentElement
    if (!frame) return
    const rect = frame.getBoundingClientRect()
    const px = (event.clientX - rect.left - frame.clientLeft) / frame.clientWidth - 0.5
    const py = (event.clientY - rect.top - frame.clientTop) / frame.clientHeight - 0.5
    const next = Math.max(minScale, Math.min(8, scale.value * factor))
    const ratio = next / scale.value
    scale.value = next
    move(px + (x.value - px) * ratio, py + (y.value - py) * ratio)
  }

  function release() {
    if (press?.image.hasPointerCapture(press.id)) press.image.releasePointerCapture(press.id)
    press = null
    dragging.value = false
  }

  function reset() {
    release()
    scale.value = 1
    move(0, 0)
  }

  function pan(event: PointerEvent) {
    if (!press || event.pointerId !== press.id) return
    const dx = event.clientX - press.x
    const dy = event.clientY - press.y
    if (!dragging.value && Math.hypot(dx, dy) < 5) return
    dragging.value = true
    const frame = press.image.parentElement
    if (!frame?.clientWidth || !frame.clientHeight) return
    move(press.tx + dx / frame.clientWidth, press.ty + dy / frame.clientHeight)
  }

  const events = {
    load: measure,
    wheel(event: WheelEvent) {
      event.preventDefault()
      if (!press && event.deltaY) zoom(event, event.deltaY > 0 ? 0.9 : 1.1)
    },
    pointerdown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0 || press) return
      const image = event.currentTarget as HTMLElement
      image.setPointerCapture(event.pointerId)
      press = { id: event.pointerId, image, x: event.clientX, y: event.clientY, tx: x.value, ty: y.value }
    },
    pointermove: pan,
    pointerup(event: PointerEvent) {
      if (event.pointerId !== press?.id) return
      pan(event)
      if (!dragging.value && scale.value <= 1) zoom(event, 2)
      release()
    },
    lostpointercapture(event: PointerEvent) {
      if (event.pointerId === press?.id) release()
    },
  }

  return { photo, scale, style, events, reset }
}
