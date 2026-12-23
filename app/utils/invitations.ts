export const INVITATION_CODE = 'ceda'
export const INVITATION_PRODUCTION_ORIGIN = 'https://ceda-app-beige.vercel.app'

export type InvitationSource = 'general' | 'family'

export function buildRegistrationInvitationUrl(source: InvitationSource = 'general', expiresAt?: Date) {
  const url = new URL('/cadastro', INVITATION_PRODUCTION_ORIGIN)
  url.searchParams.set('convite', INVITATION_CODE)
  if (source === 'family') url.searchParams.set('origem', 'familia')
  if (expiresAt) url.searchParams.set('ate', String(Math.floor(expiresAt.getTime() / 1000)))
  return url.toString()
}

export function buildPersonalRegistrationUrl(token: string) {
  return `${INVITATION_PRODUCTION_ORIGIN}/cadastro#completar-${token}`
}

export function personalRegistrationToken(hash: string) {
  return /^#completar-([\w-]{43})$/.exec(hash)?.[1] || ''
}

export function isRegistrationInvitation(query: Record<string, unknown>) {
  return query.convite === INVITATION_CODE
}

export function isInvitationExpired(query: Record<string, unknown>) {
  return query.ate !== undefined && !(Number(query.ate) * 1000 > Date.now())
}

export function invitationDescription(source: InvitationSource) {
  return source === 'family'
    ? 'Você foi convidado por alguém da família CEDA. Complete seu cadastro para entrar na comunidade.'
    : 'Você foi convidado para fazer parte da CEDA. Complete seu cadastro para entrar na comunidade.'
}
