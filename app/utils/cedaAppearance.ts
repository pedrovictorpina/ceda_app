export type CedaAppearance = 'ios27' | 'classic'
export type CedaTheme = CedaAppearance | 'essencial'

// Para religar os outros temas, inclua 'ios27' e 'essencial'.
export const enabledThemes: CedaTheme[] = ['classic']

export function normalizeCedaTheme(value: unknown): CedaTheme {
  return enabledThemes.find(theme => theme === value) ?? 'classic'
}
