import { normalizeCedaAppearance } from '~/utils/cedaAppearance'
import type { CedaAppearance } from '~/utils/cedaAppearance'

export function useCedaAppearance() {
  const saved = useCookie<CedaAppearance>('ceda-appearance', {
    default: () => 'ios27',
    maxAge: 365 * 24 * 60 * 60,
    path: '/',
    sameSite: 'lax'
  })
  const appearance = useState<CedaAppearance>('ceda:appearance', () => normalizeCedaAppearance(saved.value))
  return computed<CedaAppearance>({
    get: () => appearance.value,
    set: (value) => {
      const next = normalizeCedaAppearance(value)
      appearance.value = next
      saved.value = next
    }
  })
}
