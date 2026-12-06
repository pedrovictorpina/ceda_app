export default defineNuxtPlugin((nuxtApp) => {
  const { opacity, allowTransparency } = useGlassAppearance()
  const appearance = useCedaAppearance()
  const root = document.documentElement
  const storageKey = 'ceda.appearance.glass'
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || 'null')
    if (Number.isInteger(saved?.opacity) && saved.opacity >= 0 && saved.opacity <= 100) opacity.value = saved.opacity
    allowTransparency.value = saved?.allowTransparency === true
  } catch { /* Storage can be unavailable in private browsing. */ }

  const stop = watch([opacity, allowTransparency], ([value, allow]) => {
    root.style.setProperty('--glass-opacity', String(value / 100))
    root.toggleAttribute('data-allow-glass', allow)
    try {
      localStorage.setItem(storageKey, JSON.stringify({ opacity: value, allowTransparency: allow }))
    } catch { /* The current choice still applies for this session. */ }
  }, { immediate: true })

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  function reflect(event: PointerEvent) {
    if (appearance.value !== 'ios27' || frame || reducedMotion.matches || !(event.target instanceof Element)) return
    const surface = event.target.closest<HTMLElement>('.glass-material')
    if (!surface) return
    frame = requestAnimationFrame(() => {
      frame = 0
      const bounds = surface.getBoundingClientRect()
      surface.style.setProperty('--glint-x', `${event.clientX - bounds.left}px`)
      surface.style.setProperty('--glint-y', `${event.clientY - bounds.top}px`)
    })
  }
  document.addEventListener('pointermove', reflect, { passive: true })
  document.addEventListener('pointerdown', reflect, { passive: true })
  function cleanup() {
    stop()
    cancelAnimationFrame(frame)
    document.removeEventListener('pointermove', reflect)
    document.removeEventListener('pointerdown', reflect)
  }
  nuxtApp.vueApp.onUnmount(cleanup)
  if (import.meta.hot) import.meta.hot.dispose(cleanup)
})
