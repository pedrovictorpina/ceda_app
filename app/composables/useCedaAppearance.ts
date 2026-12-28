import { normalizeCedaTheme } from '~/utils/cedaAppearance'
import type { CedaAppearance, CedaTheme } from '~/utils/cedaAppearance'

export function useCedaTheme() {
  const saved = useCookie<CedaTheme>('ceda-appearance', {
    default: () => 'classic',
    maxAge: 365 * 24 * 60 * 60,
    path: '/',
    sameSite: 'lax'
  })
  const theme = useState<CedaTheme>('ceda:appearance', () => normalizeCedaTheme(saved.value))
  return computed<CedaTheme>({
    get: () => theme.value,
    set: (value) => {
      const next = normalizeCedaTheme(value)
      theme.value = next
      saved.value = next
    }
  })
}

export function useCedaAppearance() {
  const theme = useCedaTheme()
  return computed<CedaAppearance>(() => theme.value === 'ios27' ? 'ios27' : 'classic')
}
