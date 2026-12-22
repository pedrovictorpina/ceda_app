import { describe, expect, it } from 'vitest'
import { normalizeCedaTheme } from '../app/utils/cedaAppearance'

describe('visual do CEDA', () => {
  it('preserva o visual atual até a pessoa escolher o padrão', () => {
    expect(normalizeCedaTheme(undefined)).toBe('ios27')
    expect(normalizeCedaTheme('invalid')).toBe('ios27')
  })

  it('aceita a preferência pelo visual anterior', () => {
    expect(normalizeCedaTheme('classic')).toBe('classic')
  })

  it('aceita o tema essencial', () => {
    expect(normalizeCedaTheme('essencial')).toBe('essencial')
  })
})
