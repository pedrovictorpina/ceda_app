<script setup lang="ts">
defineProps<{ name: 'book' | 'calendar' | 'heart' | 'people' | 'news' }>()
</script>

<template>
  <svg
    class="scene-icon text-primary"
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <template v-if="name === 'book'">
      <path d="M24 12c-5-4-11-5-18-4v28c7-1 13 0 18 4 5-4 11-5 18-4V8c-7-1-13 0-18 4zM24 12v28" />
      <path
        class="turn"
        d="M24 12c5-4 9-5 14-4v24c-5-1-9 0-14 4z"
      />
    </template>
    <template v-else-if="name === 'calendar'">
      <path d="M12 10h24a5 5 0 0 1 5 5v20a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5zM7 19h34M16 6v8M32 6v8" />
      <path
        class="draw"
        d="M18 29l4 4 8-8"
      />
    </template>
    <path
      v-else-if="name === 'heart'"
      class="beat"
      d="M24 40C12 31 7 25 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 7-5 13-17 22z"
    />
    <template v-else-if="name === 'people'">
      <path
        class="talk"
        d="M16 10a6 6 0 0 1 0 12 6 6 0 0 1 0-12zM5 38c0-8 5-12 11-12s11 4 11 12"
      />
      <path
        class="talk"
        style="animation-delay:-.8s"
        d="M34 13a5 5 0 0 1 0 10 5 5 0 0 1 0-10zM32 27c7-1 11 4 11 11"
      />
    </template>
    <template v-else>
      <path d="M10 9h28a4 4 0 0 1 4 4v22a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4zM13 17h10v8H13zM29 17h7M29 24h7" />
      <path
        class="draw"
        d="M13 32h16"
      />
    </template>
  </svg>
</template>
