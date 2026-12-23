<script setup lang="ts">
const frame = useTemplateRef('frame')
const set = (name: string, value: number) => frame.value?.style.setProperty(name, String(value))

function onPointer(event: PointerEvent) {
  set('--px', event.clientX / innerWidth * 2 - 1)
  set('--py', event.clientY / innerHeight * 2 - 1)
}
const onScroll = () => set('--s', Math.min(1, scrollY / 600))

onMounted(() => {
  addEventListener('pointermove', onPointer, { passive: true })
  addEventListener('scroll', onScroll, { passive: true })
  onScroll()
})
onBeforeUnmount(() => {
  removeEventListener('pointermove', onPointer)
  removeEventListener('scroll', onScroll)
})
</script>

<template>
  <div
    ref="frame"
    class="scene"
  >
    <slot />
  </div>
</template>
