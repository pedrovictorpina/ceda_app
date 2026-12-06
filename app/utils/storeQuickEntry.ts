const numbers: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12, treze: 13,
  quatorze: 14, catorze: 14, quinze: 15, dezesseis: 16, dezessete: 17,
  dezoito: 18, dezenove: 19, vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50,
  sessenta: 60, setenta: 70, oitenta: 80, noventa: 90, cem: 100
}
const cardinals = [...Object.keys(numbers), 'três'].join('|')
const scalar = `(?:\\d+|(?:${cardinals})(?: e (?:${cardinals}))?)`
const phrase = new RegExp(`^(${scalar})\\s+(?:unidades?\\s+de\\s+)?(.+?)\\s+(?:ao preço de|por|a)\\s+(?:R\\$\\s*)?(${scalar}(?:[.,]\\d{1,2})?)\\s*(?:reais?|real)?\\s*(cada(?: um| uma)?|(?:por|a) unidade|o lote|no total|ao todo)?$`, 'iu')

export interface QuickEntry {
  name: string
  quantity: number
  cents: number
  basis: 'unit' | 'total' | 'unknown'
}

export function quickEntryNameKey(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR').trim().replace(/\s+/g, ' ')
}

function amount(value: string) {
  const key = quickEntryNameKey(value)
  if (/^\d+(?:[.,]\d{1,2})?$/.test(key)) return Number(key.replace(',', '.'))
  const terms = key.split(' e ').map(term => numbers[term])
  const [first, second] = terms
  if (first === undefined || terms.length > 2) return NaN
  if (terms.length === 1) return first
  return second !== undefined && first >= 20 && first < 100 && first % 10 === 0 && second < 10 ? first + second : NaN
}

export function parseStoreQuickEntry(text: string): QuickEntry | null {
  const cleaned = text.trim().replace(/[.!?]+$/u, '').replace(/\s+/g, ' ')
    .replace(/^hoje[,:]?\s+/iu, '')
    .replace(/^(?:vão ter|vai ter|teremos|adiciona|adicione|coloca|coloque)\s+/iu, '')
  const match = phrase.exec(cleaned)
  if (!match) return null
  const [, rawQty = '', rawName = '', rawPrice = '', suffix = ''] = match
  const quantity = amount(rawQty)
  const cents = Math.round(amount(rawPrice) * 100)
  const name = rawName.trim()
    .replace(/^pães grandes$/iu, 'Pão grande')
    .replace(/^pães pequenos$/iu, 'Pão pequeno')
    .replace(/^pães$/iu, 'Pão')
    .replace(/^bolos$/iu, 'Bolo')
    .replace(/^cafés$/iu, 'Café')
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 9999
    || !Number.isSafeInteger(cents) || cents < 1 || cents > 99999999 || name.length < 2 || name.length > 120) return null
  const basis = quantity === 1 || /cada|unidade/i.test(suffix) ? 'unit' : suffix ? 'total' : 'unknown'
  return { name: name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1), quantity, cents, basis }
}

export function quickEntryUnitCents(entry: QuickEntry, basis = entry.basis) {
  if (basis === 'unknown') return null
  if (basis === 'unit') return entry.cents
  return entry.cents % entry.quantity === 0 ? entry.cents / entry.quantity : null
}

export function parseStoreQuickRemoval(text: string) {
  const command = text.trim().replace(/[.!?]+$/u, '')
  const match = /^(?:tira|tire|retira|retire|remove|remova)\s+(?:(?:o|a|os|as)\s+)?(.+?)(?:\s+(?:do caixa|da venda|de hoje))?$/iu.exec(command)
  return match?.[1] ? quickEntryNameKey(match[1]) : null
}
