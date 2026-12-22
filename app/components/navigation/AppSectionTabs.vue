<script setup lang="ts">
import { findActiveTab, findSectionForPath } from '~/utils/navigation'

const appearance = useCedaAppearance()
const route = useRoute()
const { visibleSections } = useAppNavigation()

const section = computed(() => findSectionForPath(visibleSections.value, route.path))
const activeTab = computed(() => section.value ? findActiveTab(section.value.tabs, route.path) : undefined)
const items = computed(() => section.value?.tabs.map(tab => ({ ...tab, active: tab === activeTab.value })))
</script>

<template>
  <div
    v-if="section"
    class="section-strip mb-5 overflow-x-auto apple:p-1 classic:-mx-4 classic:px-4 classic:md:mx-0 classic:md:px-0"
    :class="section.id === 'operacao' ? 'operation-strip sticky z-30 classic:py-2' : ''"
  >
    <UNavigationMenu
      :items="items"
      :aria-label="section.label"
      :class="appearance === 'ios27' && 'glass-material w-max max-w-none rounded-full p-1'"
      variant="pill"
      :ui="section.id === 'operacao' ? { list: 'flex w-max gap-1 sm:gap-2', item: 'flex-none', link: 'apple:min-h-12 classic:min-h-11 justify-center rounded-full classic:border classic:border-default px-2 text-xs sm:px-4 sm:text-sm', linkLabel: 'overflow-visible text-clip whitespace-nowrap', linkLeadingIcon: 'hidden size-4 sm:block' } : { list: 'w-max gap-2', link: 'apple:min-h-12 classic:min-h-11 rounded-full classic:border classic:border-default px-4', linkLeadingIcon: 'size-4' }"
    >
      <template #list-leading>
        <GlassLens />
      </template>
    </UNavigationMenu>
  </div>
</template>
