interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function useAppInstall() {
  const available = useState('install:browser', () => false)
  const platform = useState<'ios' | 'android' | 'other'>('install:platform', () => 'other')
  const open = useState('install:open', () => false)
  const dismissed = useState('install:dismissed', () => false)
  const promptEvent = useState<InstallPromptEvent | null>('install:event', () => null)

  function hideForever() {
    dismissed.value = true
    try {
      localStorage.setItem('ceda:hide-install', '1')
    } catch { /* Storage may be unavailable. */ }
  }

  async function install() {
    const event = promptEvent.value
    if (!event) return
    promptEvent.value = null
    await event.prompt()
    await event.userChoice
  }

  return { available, platform, open, dismissed, promptEvent, hideForever, install }
}
