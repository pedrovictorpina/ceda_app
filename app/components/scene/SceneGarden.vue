<script setup lang="ts">
import type { PrayerItem } from '~/composables/usePrayerRequests'

const props = defineProps<{ requests: PrayerItem[] }>()
const colors = ['#f97316', '#fbbf24', '#fff7ed', '#fb923c', '#fde68a']
const pending = new Set<string>()
const plants = computed(() => props.requests.slice(0, 9).reverse().map((item, i) => {
  const answered = item.status === 'answered'
  if (!answered) pending.add(item.id)
  const height = 62 + i * 17 % 26
  return {
    id: item.id,
    answered,
    celebrate: answered && pending.has(item.id),
    height,
    color: colors[i % 5],
    transform: `translate(${200 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 44} ${226 + i % 3 * 5})`
  }
}))
</script>

<template>
  <SceneFrame>
    <slot />
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <SceneLandscape
        :hills-up="70"
        :birds="false"
      />
      <g
        class="scene-layer"
        style="--f:24"
      >
        <path
          d="M-900 214q500-16 1000 0t1200 0v500H-900z"
          fill="var(--ground-2)"
        />
        <g
          v-for="{ id, answered, celebrate, height, color, transform } in plants"
          :key="id"
          :transform="transform"
        >
          <g
            class="scene-sprout"
            :class="{ answered }"
          >
            <g class="scene-sway">
              <path
                :d="`M0 0q-5-${height / 2} 0-${height}`"
                stroke="var(--front)"
                stroke-width="4"
                fill="none"
                stroke-linecap="round"
              />
              <path
                :d="`M-2-${height * 0.35}q-20-2-22-18 20 0 22 18zM-2-${height * 0.6}q18-2 20-17-18 1-20 17zM0-${height - 3}q-9-6-7-16 9 4 7 16 0-12 9-15 0 11-9 15z`"
                fill="var(--hill-3)"
              />
              <g class="scene-flower">
                <ellipse
                  v-for="i in 6"
                  :key="i"
                  :cy="-height - 11"
                  rx="7"
                  ry="12"
                  :fill="color"
                  stroke="#c2410c"
                  stroke-width=".8"
                  :transform="`rotate(${i * 60} 0 ${-height})`"
                />
                <circle
                  :cy="-height"
                  r="6.5"
                  fill="#9a3412"
                />
              </g>
            </g>
            <template v-if="celebrate">
              <ellipse
                v-for="i in 9"
                :key="i"
                class="scene-petal"
                cy="-70"
                rx="3"
                ry="5"
                :fill="colors[i % 5]"
                :style="{ '--x': `${(i - 5) * 16}px`, 'animationDelay': `${0.3 + i * 0.06}s` }"
              />
            </template>
          </g>
        </g>
      </g>
      <g
        class="scene-layer"
        style="--f:50"
      >
        <g transform="translate(-10 280) scale(.6)"><ScenePlant /></g>
        <g transform="translate(410 284) scale(.65)"><ScenePlant /></g>
      </g>
    </svg>
  </SceneFrame>
</template>
