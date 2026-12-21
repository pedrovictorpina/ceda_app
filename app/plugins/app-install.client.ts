import { Capacitor } from '@capacitor/core'

export default defineNuxtPlugin(() => {
  const { available, platform, dismissed, promptEvent } = useAppInstall()
  const ua = navigator.userAgent
  platform.value = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    ? 'ios'
    : /Android/i.test(ua) ? 'android' : 'other'
  const standalone = window.matchMedia('(display-mode: standalone)')
  const update = () => {
    available.value = !Capacitor.isNativePlatform() && !standalone.matches && !(navigator as Navigator & { standalone?: boolean }).standalone
  }
  update()
  standalone.addEventListener('change', update)
  try {
    dismissed.value = localStorage.getItem('ceda:hide-install') === '1'
  } catch { /* Use the session default. */ }
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    promptEvent.value = event as typeof promptEvent.value
  })
  window.addEventListener('appinstalled', () => {
    available.value = false
    promptEvent.value = null
  })
})
