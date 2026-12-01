<script setup lang="ts">
// Neutral pixels preserve the center. At the rim, R and G offset the backdrop
// along the normal to the capsule. Only visible capsules generate a small map.
const svg = useTemplateRef('svg')
const id = 'glass-lens-' + useId().replace(/[^\w-]/g, '')
const width = ref(0)
const height = ref(0)
const map = ref('')
let observer: ResizeObserver | undefined
let host: HTMLElement | null = null

function update() {
  if (!host) return
  const w = host.offsetWidth
  const h = host.offsetHeight
  if (!w || !h || (width.value === w && height.value === h)) return
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const pixels = ctx.createImageData(w, h)
  const r = Math.min(h, w) / 2
  const rim = Math.min(9, r / 3)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - Math.max(r, Math.min(w - r, x + 0.5))
      const dy = y + 0.5 - Math.max(r, Math.min(h - r, y + 0.5))
      const distance = Math.hypot(dx, dy)
      const depth = r - distance
      const bend = depth > 0 && depth < rim ? 112 * Math.sin(Math.PI * depth / rim) / distance : 0
      const i = (y * w + x) * 4
      pixels.data[i] = 128 - bend * dx
      pixels.data[i + 1] = 128 - bend * dy
      pixels.data[i + 3] = 255
    }
  }
  ctx.putImageData(pixels, 0, 0)
  width.value = w
  height.value = h
  map.value = canvas.toDataURL()
  host.style.setProperty('--glass-lens', `url("#${id}")`)
}

onMounted(() => {
  host = svg.value?.parentElement ?? null
  if (!host || !/Chrom(?:e|ium)\//.test(navigator.userAgent) || !CSS.supports('backdrop-filter', 'url(#lens) blur(1px)')) return
  observer = new ResizeObserver(update)
  observer.observe(host)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  host?.style.removeProperty('--glass-lens')
})
</script>

<template>
  <svg
    ref="svg"
    width="0"
    height="0"
    aria-hidden="true"
    focusable="false"
    class="pointer-events-none absolute"
  >
    <defs v-if="map">
      <filter
        :id="id"
        filterUnits="userSpaceOnUse"
        x="0"
        y="0"
        :width="width"
        :height="height"
        color-interpolation-filters="sRGB"
      >
        <feImage
          :href="map"
          :width="width"
          :height="height"
          result="rim"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="rim"
          scale="20"
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    </defs>
  </svg>
</template>
