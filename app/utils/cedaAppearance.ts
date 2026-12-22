export type CedaAppearance = 'ios27' | 'classic'
export type CedaTheme = CedaAppearance | 'essencial'

export function normalizeCedaTheme(value: unknown): CedaTheme {
  return value === 'classic' || value === 'essencial' ? value : 'ios27'
}
