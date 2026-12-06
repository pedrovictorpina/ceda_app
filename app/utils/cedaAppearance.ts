export type CedaAppearance = 'ios27' | 'classic'

export function normalizeCedaAppearance(value: unknown): CedaAppearance {
  return value === 'classic' ? 'classic' : 'ios27'
}
