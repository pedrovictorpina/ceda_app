import type { H3Event } from 'h3'
import { normalizeSystemRoles } from '../../app/utils/systemRoles'
import { useSupabaseTokenVerifier } from './supabaseAdmin'

export async function requireRequester(event: H3Event) {
  const token = getHeader(event, 'authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
  const user = token ? (await useSupabaseTokenVerifier().auth.getUser(token)).data.user : null
  if (!user) throw createError({ statusCode: 401, statusMessage: 'Entre novamente para continuar.' })
  return { user, manager: normalizeSystemRoles(user.app_metadata?.roles).some(role => role === 'administrator' || role === 'pastor') }
}
