<script setup lang="ts">
defineOptions({ inheritAttrs: false })
withDefaults(defineProps<{ label: string, count?: number }>(), { count: 3 })
</script>

<template>
  <div
    class="w-full space-y-4"
    role="status"
    :aria-label="label"
  >
    <USkeleton
      v-for="n in count"
      :key="n"
      class="w-full rounded-xl"
      v-bind="$attrs"
    />
  </div>
</template>
