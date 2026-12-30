<script setup lang="ts">
const props = withDefaults(defineProps<{ label?: string, show?: boolean }>(), { label: 'Preparando sua experiência…', show: true })

const slow = ref(false)
watch(() => props.show, (show, _, onCleanup) => {
  slow.value = false
  if (!show || import.meta.server) return
  const timer = setTimeout(() => {
    slow.value = true
  }, 10_000)
  onCleanup(() => clearTimeout(timer))
}, { immediate: true })

const reload = () => window.location.reload()

async function settle(el: Element, done: () => void) {
  const logo = el.querySelector('img')!
  const from = logo.getBoundingClientRect()
  const target = [...document.querySelectorAll('img[src="/brand/ceda-logo-192.webp"]')]
    .map(image => image.getBoundingClientRect())
    .find(rect => rect.width && rect.top >= 0 && rect.bottom <= innerHeight)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const duration = still ? 150 : 550
  const end = target
    ? `translate(${target.x + target.width / 2 - from.x - from.width / 2}px, ${target.y + target.height / 2 - from.y - from.height / 2}px) scale(${target.width / from.width})`
    : 'scale(.2)'

  el.classList.add('pointer-events-none')
  el.querySelector('p')!.style.opacity = '0'
  el.animate({ backgroundColor: 'transparent' }, { duration, easing: 'ease-out', fill: 'forwards' })
  await logo.animate(
    still ? { opacity: 0 } : [{}, { opacity: 1, offset: 0.8 }, { transform: end, opacity: target ? 1 : 0 }],
    { duration, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' }
  ).finished
  done()
}
</script>

<template>
  <Transition
    :css="false"
    @leave="settle"
  >
    <div
      v-if="show"
      role="status"
      class="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-8 bg-default px-6"
    >
      <img
        src="/brand/ceda-logo-animada.svg"
        alt=""
        class="size-[min(68vw,20rem)] rounded-full"
      >
      <p class="text-sm font-medium text-muted">
        {{ slow ? 'Sua conexão está lenta. Ainda estamos tentando…' : label }}
      </p>
      <UButton
        v-if="slow"
        color="neutral"
        variant="outline"
        label="Tentar de novo"
        @click="reload"
      />
    </div>
  </Transition>
</template>
