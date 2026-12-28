<script setup lang="ts">
const ids = ref<string[]>([])
const expanded = ref(false)
provide('notice-stack', { ids, expanded })
</script>

<template>
  <div :class="ids.length > 1 ? 'mb-2' : ids.length ? 'mb-5' : ''">
    <div class="relative isolate grid gap-3 *:mb-0">
      <slot />
    </div>
    <UButton
      v-if="ids.length > 1"
      :class="['mx-auto mt-2 flex classic:shadow-none', !expanded && 'md:mt-5']"
      color="neutral"
      variant="link"
      size="xs"
      :aria-expanded="expanded"
      :label="expanded ? 'Recolher avisos' : ids.length === 2 ? 'Ver mais 1 aviso' : `Ver mais ${ids.length - 1} avisos`"
      :trailing-icon="expanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
      @click="expanded = !expanded"
    />
  </div>
</template>
