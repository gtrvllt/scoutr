<template>
    <div class="meta-card flex flex-row items-stretch w-full bg-white cursor-pointer"
        @mouseenter="isMetaHovered = true"
        @mouseleave="isMetaHovered = false" @click="openFocus">
        <div class="image-frame border border-black">
            <img :src="meta.image_url" :alt="`${resolvedTitle} image`" class="h-full w-full object-cover"
                loading="lazy" />
        </div>
        <div class="meta-content flex w-full min-w-0 flex-col px-6">
            <div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div class="">
                    <NuxtLink v-if="route.path === '/metas' && destinationId(meta) && countryLink"
                        :to="countryLink" class="meta-country-link block w-fit cursor-pointer" @click.stop>
                        <MetaCountry :code="destinationId(meta)!" />
                    </NuxtLink>
                    <h3 class="text-2xl leading-tight" :class="isMetaHovered ? 'font-bold' : 'font-normal'">{{ resolvedTitle }}</h3>
                    <MetaAuthor :meta="meta" />
                </div>
                <div class="flex items-center justify-end gap-2">
                    <button v-if="meta.scoutr === true" type="button" aria-label="scoutr approved"
                        class="approval relative flex size-6 shrink-0 items-center justify-center cursor-help"
                        @click.stop="($event.currentTarget as HTMLButtonElement).focus({ preventScroll: true })"
                        @keydown.esc.stop="($event.currentTarget as HTMLButtonElement).blur()">
                        <img src="/favicon.svg" alt="" class="size-5 brightness-0" />
                        <span aria-hidden="true" class="absolute right-0 top-full z-10 hidden whitespace-nowrap bg-black px-2 py-1 text-xs text-white">scoutr approved</span>
                    </button>
                    <PictoRow :actions="visibleActions" :isMetaHovered="isMetaHovered" />
                </div>
            </div>
            <MetaDescription :meta="meta" class="max-w-[80ch] line-clamp-3 wrap-anywhere text-base leading-relaxed text-neutral-700" />
            <ul v-if="normalizedTags.length" aria-label="Meta tags" class="mt-auto flex flex-wrap gap-2 pt-3">
                <li v-for="tag in normalizedTags" :key="tag">
                    <button type="button" :aria-label="`Filter by ${tag}`"
                        class="block border border-neutral-300 px-2 py-1 text-xs text-neutral-700 wrap-anywhere cursor-pointer hover:border-black"
                        @click.stop="emit('filter-tag', tag)">
                        {{ tag }}
                    </button>
                </li>
            </ul>
        </div>
        <div class="meta-map" aria-hidden="true"></div>
    </div>

    <!-- version focus -->
    <Teleport to="body">
        <transition name="meta-focus">
            <div v-if="isFocused" class="meta-focus-overlay" role="dialog" aria-modal="true"
                :aria-label="`${resolvedTitle} details`" @click.self="closeFocus">
                <div ref="focusCard" class="meta-focus-card" :class="{ 'detail-card': !isEditing }" :style="photoSize">
                    <div class="meta-focus-body">
                        <div class="meta-focus-header">
                            <h2 v-if="isEditing" class="meta-focus-title">Edit meta</h2>
                            <MetaCountry v-else-if="destinationId(meta)" :code="destinationId(meta)!" class="min-w-0 wrap-anywhere" />
                            <div class="meta-focus-actions">
                                <PictoRow v-if="!isEditing && focusActions.length" :actions="focusActions" detail />
                                <button ref="closeButton" type="button" class="meta-focus-close" @click="closeFocus" aria-label="Fermer">
                                    <UIcon name="i-lucide-x" class="cursor-pointer size-6" />
                                </button>
                            </div>
                        </div>

                        <!-- Edit form -->
                        <template v-if="isEditing">
                            <div class="edit-image-panel border-2 border-black cursor-pointer" @dragover.prevent @drop.prevent="onEditDrop">
                                <input ref="editFileInput" type="file" accept="image/*" class="hidden" @change="onEditFileChange" />
                                <div class="relative overflow-hidden edit-image-preview" @click="editFileInput?.click()">
                                    <img :src="editPreview || meta.image_url" alt="Meta image" class="h-full w-full object-cover" />
                                    <div class="absolute inset-0 flex items-center justify-center bg-black/0 hover:bg-black/30 transition-colors">
                                        <UIcon name="i-heroicons-camera" class="w-8 h-8 text-white opacity-0 group-hover:opacity-100" />
                                    </div>
                                    <button v-if="editPreview" type="button"
                                        class="absolute right-3 top-3 bg-white/80 px-3 py-1 text-xs border border-black"
                                        @click.stop="resetEditImage">clear</button>
                                </div>
                            </div>

                            <div class="flex flex-col gap-3">
                                <input v-model="editForm.name" type="text"
                                    class="w-full h-10 px-4 py-2 text-base border border-gray-200 focus:border-black focus:outline-none"
                                    placeholder="Meta name" />

                                <div class="relative">
                                    <SelectedMetaTag v-if="editSelectedTags[0]" :tag="editSelectedTags[0]" @remove="removeEditTag(editSelectedTags[0]!)" />
                                    <input v-else ref="editTagInput" v-model="editTagSearch" type="text"
                                        class="w-full h-10 px-4 py-2 text-sm border border-gray-200 focus:border-black focus:outline-none"
                                        aria-label="Add a tag" placeholder="Add a tag" :aria-invalid="!editSelectedTags.length"
                                        @keydown.enter.prevent="handleEditTagEnter"
                                        @input="filterEditSuggestions"
                                        @focus="editTagFocused = true"
                                        @blur="editTagFocused = false" />
                                    <ul v-if="!editSelectedTags.length && editSuggestions.length && editTagFocused"
                                        class="absolute z-10 mt-1 max-h-40 w-full overflow-y-auto border-2 border-black bg-white text-sm">
                                        <li v-for="s in editSuggestions" :key="s"
                                            class="cursor-pointer px-4 py-2 hover:bg-neutral-100"
                                            @pointerdown.prevent="addEditTag(s)">{{ s }}</li>
                                    </ul>
                                </div>
                                <textarea v-model="editForm.description" rows="3"
                                    class="w-full px-4 py-3 text-base border border-gray-200 focus:border-black focus:outline-none"
                                    placeholder="Description" />
                            </div>
                            <MetaPremiumOptions :pending="editLocationPending">
                                <MetaGalleryPicker v-model="editExtraPhotos" class="min-w-0 border border-neutral-200 p-3" />
                                <MetaLocationPicker :country-code="destinationId(meta)" v-model="editLocation" @update:pending="editLocationPending = $event" />
                            </MetaPremiumOptions>

                            <p v-if="editError" class="text-sm text-rose-600">{{ editError }}</p>

                            <div class="flex justify-end gap-3">
                                <button type="button"
                                    class="px-5 py-2 border-2 border-black text-sm font-medium hover:bg-gray-50 transition-colors"
                                    @click="cancelEdit">Cancel</button>
                                <button type="button"
                                    class="px-5 py-2 bg-black text-white text-sm font-medium hover:bg-gray-800 transition-colors disabled:opacity-50"
                                    :disabled="editSubmitting || !editForm.name || !hasSingleMetaTag(editSelectedTags) || editLocationPending"
                                    @click="submitEdit">
                                    {{ editSubmitting ? 'Saving…' : 'Save' }}
                                </button>
                            </div>
                        </template>

                        <!-- View mode -->
                        <template v-else>
                            <div
                                class="meta-focus-media"
                                @click="onLbClick"
                                :style="{ cursor: lbDragging ? 'grabbing' : lbScale > 1 ? 'grab' : 'zoom-in' }"
                                @wheel.prevent="onLbWheel"
                                @mousedown="onLbMouseDown"
                                @mousemove="onLbMouseMove"
                                @mouseup="onLbMouseUp"
                                @mouseleave="onLbMouseUp"
                            >
                                <img
                                    :key="currentPhoto"
                                    ref="focusImage"
                                    @load="measurePhoto"
                                    :src="currentPhoto"
                                    :alt="`${resolvedTitle} image`"
                                    :style="{ transform: `translate(${lbTranslateX}%, ${lbTranslateY}%) scale(${lbScale})`, transformOrigin: 'center center', transition: lbDragging ? 'none' : 'transform 0.15s ease' }"
                                    draggable="false"
                                />
                                <button
                                    v-if="lbScale > 1"
                                    type="button"
                                    class="meta-focus-zoom-reset"
                                    @click.stop="lbReset"
                                >Reset zoom</button>
                                <div v-if="photoUrls.length > 1" class="gallery-controls" @click.stop @mousedown.stop @wheel.stop>
                                    <button type="button" aria-label="Previous photo" @click.stop="selectPhoto(photoIndex - 1)">‹</button>
                                    <span>{{ photoIndex + 1 }} / {{ photoUrls.length }}</span>
                                    <button type="button" aria-label="Next photo" @click.stop="selectPhoto(photoIndex + 1)">›</button>
                                </div>
                            </div>
                            <section class="detail-copy">
                                <h2 class="meta-focus-title">{{ resolvedTitle }}</h2>
                                <MetaAuthor :meta="meta" />
                                <span v-if="meta.scoutr" class="flex items-center gap-2 text-xs font-semibold">
                                    <img src="/favicon.svg" alt="" class="size-4 brightness-0" />
                                    Scoutr Approved
                                </span>
                                <MetaDescription :meta="meta" class="meta-focus-description">
                                    <ul v-if="normalizedTags.length" aria-label="Meta tags" class="flex flex-wrap gap-2">
                                        <li v-for="tag in normalizedTags" :key="tag">
                                            <NuxtLink :to="{ path: '/metas', query: { tag } }"
                                                class="block border border-neutral-300 px-2 py-1 text-xs wrap-anywhere cursor-pointer hover:border-black"
                                                @click.exact="openTag(tag)">
                                                {{ tag }}
                                            </NuxtLink>
                                        </li>
                                    </ul>
                                </MetaDescription>
                                <MetaLocationView :location="meta.metadata?.location" :country-code="destinationId(meta)" />
                                <MetaReport :meta="meta" @sign-in="closeFocus" />
                            </section>
                        </template>
                    </div>
                </div>
            </div>
        </transition>
    </Teleport>
</template>

<script setup lang="ts">
import { destinationId } from '~/lib/destinations'
import { isAllowedMetaTag, hasSingleMetaTag, normalizeMetaTag, primaryMetaTags } from '~/lib/metaTag'
import { computed, reactive, ref, onBeforeUnmount, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import type { Meta } from '@/types/meta'
import { useAuthStore } from '~/stores/auth'
import { deleteMeta as apiDeleteMeta, updateMeta as apiUpdateMeta } from '~/lib/supabase.api'
import { encodeScoutrPhoto } from '~/lib/scoutrPhoto'
import { parseMetaLocation, type MetaLocation } from '~/lib/metaLocation'
import MetaLocationPicker from '~/components/meta/MetaLocationPicker.vue'
import MetaPremiumOptions from '~/components/meta/MetaPremiumOptions.vue'
import MetaLocationView from '~/components/meta/MetaLocationView.vue'
import { allPhotoUrls, extraPhotoUrls, uploadExtraPhotos, type ExtraPhoto } from '~/lib/metaMedia'
import { useSupabaseClient } from '~/lib/supabase.client'
import expandIcon from '@/assets/icons/expand.svg'
import hoverExpandIcon from '@/assets/icons/expanding.svg'
import editIcon from '@/assets/icons/edit.svg'
import hoverEditIcon from '@/assets/icons/editing.svg'
import trashIcon from '@/assets/icons/trash.svg'
import hoverTrashIcon from '@/assets/icons/trashOpen.svg'
import MetaCountry from './MetaCountry.vue'
import PictoRow from './PictoRow.vue'

const props = defineProps<{ meta: Meta; openOnMount?: boolean }>()
const route = useRoute()
const emit = defineEmits<{
    (e: 'filter-tag', tag: string): void
    (e: 'reselect-tag', tag: string): void
    (e: 'edit', meta: Meta): void
    (e: 'deleted', metaId: string): void
    (e: 'error', message: string): void
    (e: 'updated', meta: Meta): void
}>()

const authStore = useAuthStore()
const supabase = useSupabaseClient()
// UI mirrors metas_owner_and_scoutr_admin_access. Supabase enforces permissions.
const metaAdminId = 'c23f32bc-5ef0-4c91-ae0c-e40270e9ad6f'
const canManage = computed(() => {
    const id = authStore.user?.id
    return !!id && (id === metaAdminId || (props.meta.scoutr === false && props.meta.user_id === id))
})

function mutationError(error: { code?: string } | null, action: 'edit' | 'delete') {
    if (error?.code === 'PGRST116' || error?.code === '42501') {
        return `This meta no longer exists or you don’t have permission to ${action} it.`
    }
    return `Unable to ${action} this meta. Please try again.`
}
const toast = useToast()

// ─── Edit mode ───────────────────────────────────────────────────────────────
const isEditing = ref(false)
const editForm = reactive({ name: '', description: '' })
const editSelectedTags = ref<string[]>([])
const editTagSearch = ref('')
const editTagInput = ref<HTMLInputElement | null>(null)
const editTagFocused = ref(false)
const editSuggestions = ref<string[]>([])
const editAvailableTags = ref<string[]>([])
const editPreview = ref<string | null>(null)
const editNewFile = ref<File | null>(null)
const editExtraPhotos = ref<ExtraPhoto[]>([])
const editLocation = ref<MetaLocation | null>(null)
const editLocationPending = ref(false)
const editFileInput = ref<HTMLInputElement | null>(null)
const editSubmitting = ref(false)
const editError = ref<string | null>(null)

const openEdit = async () => {
    editForm.name = props.meta.name || props.meta.title || ''
    editForm.description = props.meta.description || ''
    editPreview.value = null
    editNewFile.value = null
    editExtraPhotos.value = extraPhotoUrls(props.meta)
    editLocation.value = parseMetaLocation(props.meta.metadata?.location, destinationId(props.meta))
    editLocationPending.value = false
    editError.value = null
    editSelectedTags.value = primaryMetaTags(props.meta.tags)
    editTagSearch.value = ''
    const { data } = await supabase.from('meta_tags').select('name').order('name')
    editAvailableTags.value = (data ?? []).map((t: any) => t.name).filter(isAllowedMetaTag)
    filterEditSuggestions()
    isEditing.value = true
}

const cancelEdit = () => { isEditing.value = false; editError.value = null }

const filterEditSuggestions = () => {
    const q = editTagSearch.value.trim().toLowerCase()
    const base = editAvailableTags.value.filter(t => !editSelectedTags.value.includes(t))
    editSuggestions.value = q ? base.filter(t => t.toLowerCase().includes(q)) : base.slice(0, 8)
}
const addEditTag = (tag: string) => {
    const value = normalizeMetaTag(tag)
    if (!isAllowedMetaTag(value)) return
    editSelectedTags.value = [value]
    editTagSearch.value = ''
    editSuggestions.value = []
}
const removeEditTag = (tag: string) => {
    editSelectedTags.value = editSelectedTags.value.filter(t => t !== tag)
    filterEditSuggestions()
    nextTick(() => editTagInput.value?.focus())
}
const handleEditTagEnter = () => { if (editTagSearch.value.trim()) addEditTag(editTagSearch.value.trim()) }

const onEditFileChange = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (file) setEditFile(file)
}
const onEditDrop = (e: DragEvent) => {
    const file = e.dataTransfer?.files?.[0]
    if (file) setEditFile(file)
}
const setEditFile = (file: File) => {
    editNewFile.value = file
    editPreview.value = URL.createObjectURL(file)
}
const resetEditImage = () => {
    if (editPreview.value) URL.revokeObjectURL(editPreview.value)
    editPreview.value = null
    editNewFile.value = null
}

const submitEdit = async () => {
    if (!canManage.value || !editForm.name || !hasSingleMetaTag(editSelectedTags.value) || editSubmitting.value || editLocationPending.value) return
    editSubmitting.value = true
    editError.value = null
    try {
        let imageUrl = props.meta.image_url
        if (editNewFile.value) {
            const file = props.meta.scoutr === true ? await encodeScoutrPhoto(editNewFile.value) : editNewFile.value
            const ext = file.name.split('.').pop()
            const name = `public/${crypto.randomUUID()}.${ext}`
            const { error: upErr } = await supabase.storage.from('images').upload(name, file)
            if (upErr) throw upErr
            imageUrl = supabase.storage.from('images').getPublicUrl(name).data.publicUrl
        }
        const additional = await uploadExtraPhotos(editExtraPhotos.value, async (source) => {
            const file = props.meta.scoutr ? await encodeScoutrPhoto(source) : source
            const path = `public/${crypto.randomUUID()}.${file.name.split('.').pop() || 'jpg'}`
            const { error } = await supabase.storage.from('images').upload(path, file)
            if (error) throw error
            return supabase.storage.from('images').getPublicUrl(path).data.publicUrl
        })
        const { data, error } = await apiUpdateMeta(props.meta.id, {
            name: editForm.name,
            description: editForm.description,
            tags: JSON.stringify(editSelectedTags.value),
            image_url: imageUrl,
            metadata: { ...props.meta.metadata, additional_image_urls: additional, location: editLocation.value },
            updated_by: authStore.user?.id,
        })
        if (error) throw error
        emit('updated', data as Meta)
        isEditing.value = false
    } catch (err: any) {
        editError.value = mutationError(err, 'edit')
    } finally {
        editSubmitting.value = false
    }
}


type Action = {
    name: string
    icon: string
    label: string
    hoverIcon: string
    showOnFocus: boolean
    action: () => void
    disabled?: boolean
    requiresManagement?: boolean
}

const photoUrls = computed(() => allPhotoUrls(props.meta))
const photoIndex = ref(0)
const currentPhoto = computed(() => photoUrls.value[photoIndex.value] || props.meta.image_url)
function selectPhoto(index: number) {
    if (!photoUrls.value.length) return
    lbReset()
    photoIndex.value = (index + photoUrls.value.length) % photoUrls.value.length
}
watch(photoUrls, () => { if (photoIndex.value >= photoUrls.value.length) selectPhoto(0) })
const isFocused = ref(false)
const openFocus = () => {
    photoIndex.value = 0
    isFocused.value = true
}

onMounted(() => { if (props.openOnMount) openFocus() })
const isMetaHovered = ref(false)

const onEditMeta = () => {
    if (!canManage.value) return
    if (!isFocused.value) isFocused.value = true
    openEdit()
}

const isDeleting = ref(false)

const onDeleteMeta = async () => {
    if (!canManage.value || isDeleting.value) return
    const confirmed = window.confirm('Supprimer cette méta ? Cette action est irréversible.')
    if (!confirmed) return
    try {
        isDeleting.value = true
        const { error } = await apiDeleteMeta(props.meta.id)
        if (error) throw error
        toast.add({ title: 'Meta deleted', color: 'neutral' })
        emit('deleted', props.meta.id)
        closeFocus()
    } catch (err: any) {
        emit('error', mutationError(err, 'delete'))
    } finally {
        isDeleting.value = false
    }
}
const actions = reactive<Action[]>([
    { icon: expandIcon, action: openFocus, name: 'expand', label: 'Expand meta details', hoverIcon: hoverExpandIcon, showOnFocus: false },
    { icon: editIcon, action: onEditMeta, name: 'edit', label: 'Edit meta', hoverIcon: hoverEditIcon, showOnFocus: true, requiresManagement: true },
    { icon: trashIcon, action: onDeleteMeta, name: 'delete', label: 'Delete meta', hoverIcon: hoverTrashIcon, showOnFocus: true, requiresManagement: true },
])

const visibleActions = computed(() => actions
    .filter(action => !action.requiresManagement || canManage.value)
    .map(action => ({
        ...action,
        disabled: action.disabled || (action.name === 'delete' && isDeleting.value),
    })))

watch(canManage, allowed => {
    if (!allowed && isEditing.value) cancelEdit()
})

const focusActions = computed(() => visibleActions.value.filter((action) => action.showOnFocus))

const normalizedTags = computed(() => {
    if (!props.meta.tags) return []
    if (Array.isArray(props.meta.tags)) return props.meta.tags
    try {
        const parsed = JSON.parse(props.meta.tags)
        if (Array.isArray(parsed)) return parsed
    } catch {
        return props.meta.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    }
    return []
})



const closeFocus = () => {
    isFocused.value = false
    isEditing.value = false
    lbReset()
}

const openTag = (tag: string) => {
    closeFocus()
    if (route.path === '/metas' && route.query.tag === tag) emit('reselect-tag', tag)
}

const focusCard = ref<HTMLElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
let previousFocus: HTMLElement | null = null

const handleKeyDown = (event: KeyboardEvent) => {
    if (!isFocused.value) return
    if (event.key === 'Tab' && focusCard.value) {
        const controls = [...focusCard.value.querySelectorAll<HTMLElement>('button:enabled, a[href], input:not([type=hidden]):enabled, textarea:enabled, select:enabled')].filter(el => el.getClientRects().length > 0)
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (document.activeElement === (event.shiftKey ? first : last)) {
            event.preventDefault()
            ;(event.shiftKey ? last : first)?.focus()
        }
    }
    if (!isEditing.value && photoUrls.value.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault()
        selectPhoto(photoIndex.value + (event.key === 'ArrowLeft' ? -1 : 1))
    }
    if (event.key === 'Escape') {
        closeFocus()
    }
}

// ─── Lightbox zoom/pan ────────────────────────────────────────────────────────
const lbScale = ref(1)
const focusImage = ref<HTMLImageElement | null>(null)
const photoSize = ref<Record<string, string>>({})
function measurePhoto() {
    const image = focusImage.value
    if (!image?.naturalHeight) return
    photoSize.value = {
        '--photo-width': image.naturalWidth + 'px',
        '--photo-ratio': String(image.naturalWidth / image.naturalHeight),
    }
}
const lbTranslateX = ref(0)
const lbTranslateY = ref(0)
const lbDragging = ref(false)
let lbDragStart = { x: 0, y: 0 }
let lbMoved = false

// Translation percentages are relative to the image, including when it is smaller than the frame.
function setLbPosition(x: number, y: number) {
    const image = focusImage.value
    const frame = image?.parentElement
    if (!image || !frame) return
    const clamp = (offset: number, size: number, viewport: number) => {
        const limit = size ? Math.max(0, lbScale.value - viewport / size) * 50 : 0
        return Math.max(-limit, Math.min(limit, offset))
    }
    lbTranslateX.value = clamp(x, image.clientWidth, frame.clientWidth)
    lbTranslateY.value = clamp(y, image.clientHeight, frame.clientHeight)
}

function lbReset() {
    lbDragging.value = false
    lbScale.value = 1
    lbTranslateX.value = 0
    lbTranslateY.value = 0
}
function onLbClick(e: MouseEvent) {
    if (lbMoved || e.detail > 1) return
    if (lbScale.value > 1) return lbReset()
    const rect = focusImage.value?.getBoundingClientRect()
    if (!rect?.width || !rect.height) return
    lbScale.value = 2
    // At 2×, offset the image by the distance from the pointer to its centre.
    setLbPosition(
        50 - (e.clientX - rect.left) * 100 / rect.width,
        50 - (e.clientY - rect.top) * 100 / rect.height,
    )
}
function onLbWheel(e: WheelEvent) {
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    lbScale.value = Math.min(8, Math.max(1, lbScale.value * delta))
    setLbPosition(lbTranslateX.value, lbTranslateY.value)
}
function onLbMouseDown(e: MouseEvent) {
    lbMoved = false
    if (lbScale.value <= 1) return
    lbDragging.value = true
    lbDragStart = { x: e.clientX, y: e.clientY }
}
function onLbMouseMove(e: MouseEvent) {
    if (!lbDragging.value) return
    if (!lbMoved && Math.hypot(e.clientX - lbDragStart.x, e.clientY - lbDragStart.y) < 3) return
    lbMoved = true
    const image = focusImage.value
    if (!image?.clientWidth || !image.clientHeight) return
    setLbPosition(
        lbTranslateX.value + (e.clientX - lbDragStart.x) * 100 / image.clientWidth,
        lbTranslateY.value + (e.clientY - lbDragStart.y) * 100 / image.clientHeight,
    )
    lbDragStart = { x: e.clientX, y: e.clientY }
}
function onLbMouseUp() {
    lbDragging.value = false
}

onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeyDown)
    if (isFocused.value) document.body.style.overflow = ''
    if (editPreview.value) URL.revokeObjectURL(editPreview.value)
})

watch(isFocused, (focused) => {
    if (focused) {
        previousFocus = document.activeElement as HTMLElement | null
        nextTick(() => closeButton.value?.focus({ preventScroll: true }))
    } else {
        previousFocus?.focus({ preventScroll: true })
    }
    document.body.style.overflow = focused ? 'hidden' : ''
})
///// gestion du titre à afficher
const resolvedTitle = computed(() => props.meta.title || props.meta.name || 'Meta')

// link to country page (assumes route /country/:code)
const countryLink = computed(() => {
    const code = destinationId(props.meta)?.trim()?.toLowerCase()
    if (!code) return null
    return `/country/${code}`
})
</script>

<style scoped>
.approval:focus span { display: block; }
@media (hover: hover) {
    .approval:hover span { display: block; }
}
@media (pointer: coarse) {
    .approval::before { content: ''; position: absolute; inset: -10px -6px; }
}

.meta-card {
    overflow: clip;
    overflow-clip-margin: 5px;
    box-sizing: border-box;
}

.image-frame {
    position: relative;
    width: 220px;
    min-width: 220px;
    min-height: 180px;
    background: #d7cfce;
    overflow: hidden;
}

.image-frame > img {
    position: absolute;
    inset: 0;
}

.meta-content {
    padding-right: 4px;
}

@media (min-width: 768px) {
    .image-frame {
        width: 400px;
        min-height: 200px;
    }
}

.meta-map {
    position: absolute;
    inset: 0;
    background-image: url('https://uploads-ssl.webflow.com/641b5f3c4b5cb9df5c8e87af/6420636d4fb490b8da8932e8_italy-map.svg');
    background-position: center;
    background-repeat: no-repeat;
    background-size: 320px auto;
    opacity: 0.05;
    pointer-events: none;
}

.meta-focus-overlay {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(0, 0, 0, 0.68);
    backdrop-filter: blur(5px);
    padding: 24px;
    z-index: 1000;
}

.meta-focus-card {
    position: relative;
    max-width: 960px;
    width: 100%;
    max-height: 90vh;
    background-color: #ffffff;
    border: 2px solid #000000;
    display: flex;
    flex-direction: column;
    padding: 32px;
    overflow: hidden;
}

.meta-focus-body {
    display: flex;
    flex-direction: column;
    gap: 24px;
    height: 100%;
    overflow: hidden;
}

.meta-focus-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
}

.detail-card {
    --preferred-width: min(92vw, clamp(1200px, var(--photo-width, 1085px) / 0.7, 1550px));
    --copy-width: max(300px, var(--preferred-width) * 0.3);
    width: min(var(--preferred-width), 89dvh * var(--photo-ratio, 1) + var(--copy-width) + 2px);
    max-width: none;
    padding: 0;
    border-width: 1px;
    color: #171717;
}

.meta-focus-card:not(.detail-card) .meta-focus-body { overflow: auto; }

.gallery-controls { position: absolute; bottom: 10px; right: 10px; display: flex; align-items: center; gap: 8px; background: white; border: 1px solid black; padding: 0 4px; cursor: default; font-size: 13px; }
.gallery-controls button { font-size: 24px; cursor: pointer; }

.detail-card .meta-focus-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) var(--copy-width);
    grid-template-rows: auto minmax(0, 1fr);
    gap: 0;
    max-height: 90dvh;
}

.detail-card .meta-focus-header {
    grid-column: 2;
    align-items: center;
    padding: 12px 18px 12px clamp(20px, 2vw, 36px);
}

.detail-card .meta-focus-actions {
    margin-left: auto;
    flex-shrink: 0;
    align-items: center;
}

.detail-card .meta-focus-close {
    display: grid;
    place-items: center;
}

.detail-card button {
    min-width: 36px;
    min-height: 36px;
}

@media (prefers-reduced-motion: no-preference) {
    .meta-focus-close > * { transition: transform 200ms ease-out; }
    .meta-focus-close:hover > * { transform: rotate(90deg) scale(1.15); }
}

.meta-focus-media {
    grid-area: 1 / 1 / 3 / 2;
    position: relative;
    display: grid;
    place-items: center;
    min-width: 0;
    min-height: min(316px, 65dvh);
    overflow: hidden;
}

.meta-focus-media > img {
    width: 100%;
    height: auto;
    object-fit: contain;
    user-select: none;
}

.detail-copy {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 12px clamp(20px, 2vw, 36px) 28px;
    overflow: auto;
    overflow-wrap: anywhere;
}

.detail-copy > * { flex: none; }
.detail-copy .meta-focus-title { font-size: clamp(24px, 2vw, 34px); }
.detail-copy :deep(a[target="_blank"]) { margin-top: auto; color: #666; }

@media (max-width: 900px) {
    .meta-focus-overlay { padding: 10px; }
    .detail-card { width: min(100%, max(320px, 55dvh * var(--photo-ratio, 1))); }
    .detail-card .meta-focus-body {
        display: block;
        overflow-y: auto;
    }
    .detail-card .meta-focus-header {
        position: sticky;
        top: 0;
        z-index: 2;
        background: white;
        padding: 5px 10px;
    }
    .detail-card button { min-width: 44px; min-height: 44px; }
    .meta-focus-media { min-height: 0; }
    .detail-copy { padding: 22px; }
}

.meta-focus-zoom-reset {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 12px;
    color: rgba(255,255,255,0.8);
    background: rgba(0,0,0,0.45);
    border: none;
    border-radius: 999px;
    padding: 4px 14px;
    cursor: pointer;
    transition: color 0.15s;
}
.meta-focus-zoom-reset:hover {
    color: #fff;
}

.meta-focus-title {
    font-size: 32px;
    font-weight: 700;
    line-height: 1.1;
}

.meta-country-link,
.meta-card [aria-label="Meta tags"] button,
.meta-focus-description [aria-label="Meta tags"] a {
    cursor: pointer;
}

.meta-focus-description {
    font-size: 16px;
    line-height: 1.55;
    white-space: pre-line;
}

.country-flag {
    font-size: 22px;
    line-height: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-family: 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', 'Twemoji', 'sans-serif';
}

.flag-wrapper {
    cursor: pointer;
}

.meta-focus-actions {
    display: flex;
    gap: 12px;
}

.edit-image-panel {
    overflow: hidden;
}

.edit-image-preview {
    height: 220px;
    cursor: pointer;
}

.meta-focus-enter-active,
.meta-focus-leave-active {
    transition: opacity 0.2s ease;
}

.meta-focus-enter-from,
.meta-focus-leave-to {
    opacity: 0;
}
</style>
