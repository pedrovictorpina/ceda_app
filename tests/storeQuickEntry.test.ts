import { describe, expect, it } from 'vitest'
import { parseStoreQuickEntry, parseStoreQuickRemoval, quickEntryNameKey, quickEntryUnitCents } from '../app/utils/storeQuickEntry'

describe('Balcão rápido', () => {
  it('understands the approved bread example', () => {
    expect(parseStoreQuickEntry('Hoje vão ter dez pães grandes ao preço de dez reais cada.')).toEqual({
      name: 'Pão grande', quantity: 10, cents: 1000, basis: 'unit'
    })
  })

  it('asks about a price without a basis', () => {
    const entry = parseStoreQuickEntry('10 pães grandes a 10 reais')!
    expect(quickEntryUnitCents(entry)).toBeNull()
    expect(quickEntryUnitCents(entry, 'unit')).toBe(1000)
    expect(quickEntryUnitCents(entry, 'total')).toBe(100)
  })

  it('respects cents and does not round an indivisible lot', () => {
    const entry = parseStoreQuickEntry('Três cafés por R$ 4,50 cada')!
    expect(quickEntryUnitCents(entry)).toBe(450)
    expect(quickEntryUnitCents(parseStoreQuickEntry('3 cafés por R$ 10 no total')!)).toBeNull()
  })

  it('rejects incomplete or excessive values and normalizes names for matching', () => {
    for (const phrase of ['pães', '0 bolos por R$ 10 cada', '99999 bolos por 10 cada', '2 bolos a zero reais']) {
      expect(parseStoreQuickEntry(phrase)).toBeNull()
    }
    expect(quickEntryNameKey('  PÃO   Grande  ')).toBe('pao grande')
  })

  it('recognizes removal from this cash session without turning it into an addition', () => {
    expect(parseStoreQuickRemoval('Tira o pão caseiro do caixa.')).toBe('pao caseiro')
    expect(parseStoreQuickRemoval('Retire o enroladinho de hoje')).toBe('enroladinho')
    expect(parseStoreQuickRemoval('Dois cafés a dez reais cada')).toBeNull()
  })
})
