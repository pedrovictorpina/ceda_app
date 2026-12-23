import { describe, expect, it } from 'vitest'
import { buildPersonalRegistrationUrl, buildRegistrationInvitationUrl, invitationDescription, isInvitationExpired, isRegistrationInvitation, personalRegistrationToken } from '../app/utils/invitations'

describe('registration invitations', () => {
  it('keeps the personal token in the fragment, outside server logs', () => {
    const token = 'aB_-'.repeat(10) + 'xyz'
    const url = new URL(buildPersonalRegistrationUrl(token))
    expect(url.search).toBe('')
    expect(personalRegistrationToken(url.hash)).toBe(token)
    expect(personalRegistrationToken('#completar-curto')).toBe('')
  })

  it('builds a fixed production registration invitation link without personal data', () => {
    expect(buildRegistrationInvitationUrl()).toBe('https://ceda-app-beige.vercel.app/cadastro?convite=ceda')
  })

  it('marks family invitations as attribution only', () => {
    expect(buildRegistrationInvitationUrl('family')).toBe('https://ceda-app-beige.vercel.app/cadastro?convite=ceda&origem=familia')
    expect(invitationDescription('family')).toContain('família')
  })

  it('recognizes only the CEDA invitation code', () => {
    expect(isRegistrationInvitation({ convite: 'ceda' })).toBe(true)
    expect(isRegistrationInvitation({ convite: 'alterado' })).toBe(false)
    expect(isRegistrationInvitation({})).toBe(false)
  })

  it('expires temporary invitations only after the chosen moment', () => {
    const query = (offset: number) => Object.fromEntries(new URL(buildRegistrationInvitationUrl('general', new Date(Date.now() + offset))).searchParams)
    expect(isInvitationExpired(query(60_000))).toBe(false)
    expect(isInvitationExpired(query(-60_000))).toBe(true)
    expect(isInvitationExpired({ convite: 'ceda' })).toBe(false)
    expect(isInvitationExpired({ ate: 'alterado' })).toBe(true)
  })
})
