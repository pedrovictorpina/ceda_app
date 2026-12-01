<script setup lang="ts">
import { findActiveTab, findSectionForPath } from '~/utils/navigation'

const route = useRoute()
const { visibleSections } = useAppNavigation()

const section = computed(() => findSectionForPath(visibleSections.value, route.path))
const activeTab = computed(() => section.value ? findActiveTab(section.value.tabs, route.path) : undefined)
const items = computed(() => section.value?.tabs.map(tab => ({ ...tab, active: tab === activeTab.value })))
</script>

<template>
  <div
    v-if="section"
    class="section-strip mb-5 overflow-x-auto p-1"
    :class="section.id === 'operacao' ? 'operation-strip sticky z-30' : ''"
  >
    <UNavigationMenu
      :items="items"
      :aria-label="section.label"
      class="glass-material w-max max-w-none rounded-full p-1"
      variant="pill"
      :ui="section.id === 'operacao' ? { list: 'flex w-max gap-1 sm:gap-2', item: 'flex-none', link: 'min-h-12 justify-center rounded-full px-2 text-xs sm:px-4 sm:text-sm', linkLabel: 'overflow-visible text-clip whitespace-nowrap', linkLeadingIcon: 'hidden size-4 sm:block' } : { list: 'w-max gap-2', link: 'min-h-12 rounded-full px-4', linkLeadingIcon: 'size-4' }"
    />
  </div>
</template>
