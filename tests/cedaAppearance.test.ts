import { describe, expect, it } from 'vitest'
import { normalizeCedaTheme } from '../app/utils/cedaAppearance'

describe('visual do CEDA', () => {
  it('usa só o Padrão, mesmo para quem tinha escolhido outro tema', () => {
    for (const saved of [undefined, 'invalid', 'ios27', 'essencial', 'classic']) {
      expect(normalizeCedaTheme(saved)).toBe('classic')
    }
  })
})
