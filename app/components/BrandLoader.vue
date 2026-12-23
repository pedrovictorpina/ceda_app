<script setup lang="ts">
const props = withDefaults(defineProps<{
  label?: string
  size?: 'sm' | 'md' | 'lg'
}>(), {
  label: 'Carregando…',
  size: 'md'
})

const root = ref<HTMLElement | null>(null)
const mark = ref<HTMLElement | null>(null)
const orbit = ref<HTMLElement | null>(null)
const halo = ref<HTMLElement | null>(null)
const sizes = { sm: 'size-10', md: 'size-20', lg: 'size-28' } as const
let stopAnimation: (() => void) | undefined
let disposed = false

onMounted(async () => {
  const { gsap } = await import('gsap')
  if (disposed || !root.value || !mark.value || !orbit.value || !halo.value) return

  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.to(orbit.value, { rotation: 360, duration: 2.4, ease: 'none', repeat: -1 })
    gsap.to(mark.value, { y: -3, scale: 1.04, duration: 0.9, ease: 'sine.inOut', repeat: -1, yoyo: true })
    gsap.to(halo.value, { opacity: 0.65, scale: 1.12, duration: 1.25, ease: 'sine.inOut', repeat: -1, yoyo: true })
  })
  stopAnimation = () => media.revert()
})

onUnmounted(() => {
  disposed = true
  stopAnimation?.()
})
</script>

<template>
  <div
    ref="root"
    role="status"
    aria-live="polite"
    class="flex flex-col items-center justify-center gap-3 text-center"
  >
    <span class="sr-only">{{ props.label }}</span>
    <span
      aria-hidden="true"
      class="relative grid shrink-0 place-items-center"
      :class="sizes[props.size]"
    >
      <span
        ref="halo"
        class="absolute inset-1 rounded-full bg-primary/25 blur-xl"
      />
      <span
        ref="orbit"
        class="brand-loader-orbit absolute inset-0 rounded-full border-2 border-primary/15"
      />
      <span
        ref="mark"
        class="relative block size-[72%] rounded-full shadow-lg shadow-primary/20"
      >
        <svg
          viewBox="0 0 1254 1254"
          class="size-full"
        >
          <circle
            cx="627"
            cy="627"
            r="620"
            fill="#f97316"
          />
          <path
            fill="#fff"
            d="M610 933C430 840 303 720 303 595c0-105 77-170 172-170 60 0 105 30 130 70-45 65-35 145 20 205 40 45 95 65 148 85 57-25 107-60 139-97-52 102-172 182-302 245z"
          />
          <path
            class="brand-loader-flame"
            fill="#fff"
            d="M770 765c-90-40-169-105-169-190 0-135 132-135 132-205 0-30-18-55-48-73 75 8 122 58 122 118 0 45-27 75-27 110 0 25 20 44 42 44 33 0 58-39 33-125 45 31 80 76 80 131 0 85-75 150-165 190z"
          />
        </svg>
      </span>
    </span>
    <span
      v-if="props.size !== 'sm'"
      aria-hidden="true"
      class="text-sm font-medium text-muted"
    >
      {{ props.label }}
    </span>
  </div>
</template>

<style scoped>
.brand-loader-orbit::after {
  position: absolute;
  top: -4px;
  left: 50%;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #f97316;
  box-shadow: 0 0 12px #f97316;
  content: '';
}

.brand-loader-flame {
  transform-origin: 770px 765px;
  animation: brand-loader-flame .7s ease-in-out infinite alternate;
}

@keyframes brand-loader-flame {
  from { transform: rotate(-2deg); }
  50% { transform: scale(.95, 1.08) rotate(3deg); }
  to { transform: scale(1.03, .95) rotate(-3deg); }
}

@media (prefers-reduced-motion: reduce) {
  .brand-loader-flame { animation: none; }
  .brand-loader-orbit::after { box-shadow: none; }
}
</style>
