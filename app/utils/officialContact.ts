export const CHURCH_ADDRESS = 'R. Tibúrcio de Azevedo, 305 - Americana, Alvorada - RS, 94820-480'
export const CHURCH_SLOGAN = 'Onde a Fé se torna Amor'
export const CHURCH_SERVICE = 'Culto de Celebração aos domingos, às 19h'
export const CHURCH_LINKS_URL = 'https://linkme.bio/igrejaceda'

export const ministryChannels = [
  { name: 'Sementinha CEDA Kids', description: 'Ministério infantil', instagram: 'https://www.instagram.com/cedakids_/', handle: '@cedakids_', icon: 'i-lucide-sprout', area: { label: 'Abrir Sementinhas', to: '/sementinhas' } },
  { name: 'CEDA Vende', description: 'Vendas da Igreja CEDA', instagram: 'https://www.instagram.com/cedavende/', handle: '@cedavende', icon: 'i-lucide-store', area: { label: 'Abrir Loja', to: '/loja' } },
  { name: 'Mulheres CEDA', description: 'Ministério de Mulheres', instagram: 'https://www.instagram.com/mulheres_ceda/', handle: '@mulheres_ceda', icon: 'i-lucide-heart', area: { label: 'Ver ministérios', to: '/comunidade' } },
  { name: 'Homens CEDA', description: 'Alfas em Cristo', instagram: 'https://www.instagram.com/homens_ceda/', handle: '@homens_ceda', icon: 'i-lucide-users-round', area: { label: 'Ver ministérios', to: '/comunidade' } },
  { name: 'Somos North', description: 'Jovens', instagram: 'https://www.instagram.com/somosnorth/', handle: '@somosnorth', icon: 'i-lucide-sparkles', area: { label: 'Ver ministérios', to: '/comunidade' } }
]

/** Public church contacts only. No member or leader contact is used as a substitute. */
export function officialPhoneLink(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 15 ? `tel:+${digits}` : ''
}

export function officialWhatsAppLink(value: string): string {
  const digits = value.replace(/\D/g, '')
  return digits.length >= 10 && digits.length <= 15 ? `https://wa.me/${digits}` : ''
}

export function officialEmailLink(value: string): string {
  const email = value.trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/[%?&#]/.test(email) ? `mailto:${email}` : ''
}

export function officialMapLink(url: string, address: string): string {
  if (url.trim()) {
    try {
      const parsed = new URL(url.trim())
      if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href
    } catch { /* An invalid configured URL should not become a broken action. */ }
  }
  return address.trim() ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}` : ''
}
