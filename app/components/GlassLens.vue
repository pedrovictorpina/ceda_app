<script setup lang="ts">
const appearance = useCedaAppearance()
const ready = ref(false)

onMounted(async () => {
  if (matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)').matches) return
  await import('~/assets/liquid-glass/liquid-glass.js')
  ready.value = true
})
</script>

<template>
  <span
    v-if="ready && appearance === 'ios27'"
    aria-hidden="true"
    class="glass"
  />
</template>
