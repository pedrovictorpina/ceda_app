import { describe, expect, it } from 'vitest'
import { normalizeCedaAppearance } from '../app/utils/cedaAppearance'

describe('visual do CEDA', () => {
  it('preserva o visual atual até a pessoa escolher o padrão', () => {
    expect(normalizeCedaAppearance(undefined)).toBe('ios27')
    expect(normalizeCedaAppearance('invalid')).toBe('ios27')
  })

  it('aceita a preferência pelo visual anterior', () => {
    expect(normalizeCedaAppearance('classic')).toBe('classic')
  })
})
