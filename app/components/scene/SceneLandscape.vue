<script setup lang="ts">
withDefaults(defineProps<{ hillsUp?: number, birds?: boolean }>(), { hillsUp: 0, birds: true })
</script>

<template>
  <g>
    <g
      class="scene-layer"
      style="--f:3"
    >
      <g class="scene-night">
        <circle
          v-for="i in 60"
          :key="i"
          class="scene-star"
          :cx="-700 + i * 197 % 1800"
          :cy="-260 + i * 89 % 420"
          :r="0.7 + i % 3 * 0.4"
          fill="#fff"
          :style="{ animationDelay: `${-(i % 9) * 0.7}s` }"
        />
        <path
          d="M72 70a24 24 0 1 0 15 40 20 20 0 0 1-15-40z"
          fill="var(--sun)"
        />
      </g>
      <g
        class="scene-day"
        fill="var(--sun)"
      >
        <circle
          cx="70"
          cy="110"
          r="70"
          opacity=".35"
        />
        <circle
          cx="70"
          cy="110"
          r="46"
        />
      </g>
    </g>
    <g
      class="scene-layer"
      style="--f:8"
    >
      <g
        class="scene-cloud"
        fill="var(--cloud)"
        opacity=".75"
      >
        <path d="M-70 82a20 20 0 0 1 38-9 16 16 0 0 1 26 9zM370 92a18 18 0 0 1 34-8 14 14 0 0 1 24 8zM-330 60a22 22 0 0 1 42-9 17 17 0 0 1 28 9z" />
      </g>
      <g
        v-if="birds"
        class="scene-day"
      >
        <g
          class="scene-birds"
          fill="none"
          stroke="#7c2d12"
          stroke-width="2.4"
          stroke-linecap="round"
        >
          <path d="M0 60q6-8 10 0q4-8 10 0" />
          <path d="M26 74q6-8 10 0q4-8 10 0" />
          <path d="M-8 82q6-8 10 0q4-8 10 0" />
        </g>
      </g>
    </g>
    <g :transform="`translate(0 ${-hillsUp})`">
      <g
        class="scene-layer"
        style="--f:11"
      >
        <path
          class="scene-rise"
          d="M-900 250q150-110 300-20t300-40 300 10 260-10 300 0 400 20v900H-900z"
          fill="var(--hill-1)"
        />
      </g>
      <g
        class="scene-layer"
        style="--f:18"
      >
        <path
          class="scene-rise"
          style="animation-delay:.1s"
          d="M-900 290q200-70 380-20t360-25 340 20 400-20 420 40v900H-900z"
          fill="var(--hill-2)"
        />
      </g>
    </g>
  </g>
</template>
