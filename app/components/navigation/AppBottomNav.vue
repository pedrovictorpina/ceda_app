<script setup lang="ts">
import type { NavigationItem } from '~/types/domain'

const props = defineProps<{ items: NavigationItem[], activeTo?: string, menuOpen: boolean }>()
const appearance = useCedaAppearance()
const emit = defineEmits<{ openMenu: [] }>()
const dock = useTemplateRef('dock')
const activeIndex = computed(() => props.menuOpen ? props.items.length : props.items.findIndex(item => item.to === props.activeTo))
const dragIndex = ref<number | null>(null)
const compact = ref(false)
let start: { x: number, id: number } | undefined
let suppressClick = false
let previousScroll = 0

function pointerDown(event: PointerEvent) {
  if (!event.isPrimary || event.button !== 0) return
  suppressClick = false
  start = { x: event.clientX, id: event.pointerId }
}

function pointerMove(event: PointerEvent) {
  if (!dock.value || start?.id !== event.pointerId) return
  if (dragIndex.value === null && Math.abs(start.x - event.clientX) < 8) return
  const bounds = dock.value.getBoundingClientRect()
  const position = (event.clientX - bounds.left) / bounds.width * (props.items.length + 1) - 0.5
  dragIndex.value = Math.min(props.items.length, Math.max(0, position))
  dock.value.setPointerCapture(event.pointerId)
}

function finish(event: PointerEvent) {
  if (event.pointerId !== start?.id) return
  start = undefined
  const chosen = dragIndex.value
  dragIndex.value = null
  if (chosen === null || event.type !== 'pointerup') return
  suppressClick = true
  const item = props.items[Math.round(chosen)]
  if (item) void navigateTo(item.to)
  else emit('openMenu')
}

function preventDuplicate(event: MouseEvent) {
  if (suppressClick && event.detail) {
    event.preventDefault()
    event.stopPropagation()
  }
  suppressClick = false
}

function onScroll() {
  const y = window.scrollY
  if (Math.abs(y - previousScroll) < 8 && y > 0) return
  compact.value = y > 64 && y > previousScroll
  previousScroll = y
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('pointerup', finish)
  window.addEventListener('pointercancel', finish)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('pointerup', finish)
  window.removeEventListener('pointercancel', finish)
})
</script>

<template>
  <NavigationAppClassicBottomNav
    v-if="appearance === 'classic'"
    :items="items"
    :active-to="activeTo"
    :menu-open="menuOpen"
    @open-menu="emit('openMenu')"
  />
  <nav
    v-else
    ref="dock"
    aria-label="Navegação móvel"
    class="app-dock glass-material hide-while-typing fixed z-40 grid rounded-full md:hidden"
    :class="{ compact, scrubbing: dragIndex !== null }"
    :style="{ '--tabs': items.length + 1, '--selected': dragIndex ?? activeIndex }"
    @dragstart.prevent
    @pointerdown="pointerDown"
    @pointermove="pointerMove"
    @click.capture="preventDuplicate"
  >
    <GlassLens />
    <span
      v-show="dragIndex !== null || activeIndex >= 0"
      aria-hidden="true"
      class="dock-selection"
    />
    <UButton
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :active="!menuOpen && item.to === activeTo"
      color="neutral"
      variant="ghost"
      class="dock-tab focus-ring"
      :class="{ selected: !menuOpen && item.to === activeTo }"
      :aria-current="!menuOpen && item.to === activeTo ? 'page' : undefined"
    >
      <UIcon
        :name="item.icon"
        class="size-5"
      />
      <span class="max-w-full truncate">{{ item.shortLabel || item.label }}</span>
    </UButton>
    <UButton
      color="neutral"
      variant="ghost"
      type="button"
      class="dock-tab focus-ring"
      :class="{ selected: menuOpen }"
      aria-haspopup="dialog"
      :aria-expanded="menuOpen"
      @click="emit('openMenu')"
    >
      <UIcon
        name="i-lucide-layout-grid"
        class="size-5"
      />
      <span>Menu</span>
    </UButton>
  </nav>
</template>
