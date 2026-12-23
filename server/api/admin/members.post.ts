import { randomBytes } from 'node:crypto'
import { validateAuthEmail } from '../../../app/utils/authFlow'
import { normalizeSystemRoles } from '../../../app/utils/systemRoles'
import { useSupabaseAdmin, useSupabaseTokenVerifier } from '../../utils/supabaseAdmin'

export default defineEventHandler(async (event) => {
  const token = getHeader(event, 'authorization')?.match(/^Bearer\s+(.+)$/i)?.[1]
  if (!token) throw createError({ statusCode: 401, statusMessage: 'Sessão administrativa não encontrada.' })
  const { data: { user: requester } } = await useSupabaseTokenVerifier().auth.getUser(token)
  if (!requester) throw createError({ statusCode: 401, statusMessage: 'A sessão não é mais válida.' })
  if (!normalizeSystemRoles(requester.app_metadata?.roles).some(role => role === 'administrator' || role === 'pastor')) {
    throw createError({ statusCode: 403, statusMessage: 'Somente a gestão pode cadastrar membros.' })
  }

  const body = await readBody<{ fullName?: unknown, email?: unknown, phone?: unknown }>(event)
  const fullName = String(body?.fullName || '').trim()
  const email = String(body?.email || '').trim().toLowerCase()
  const phone = String(body?.phone || '').trim().slice(0, 30) || null
  if (fullName.length < 2 || fullName.length > 120 || validateAuthEmail(email)) {
    throw createError({ statusCode: 400, statusMessage: 'Informe o nome completo e um e-mail válido.' })
  }

  const admin = useSupabaseAdmin()
  const password = `Ceda1${randomBytes(6).toString('hex')}`
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    app_metadata: { roles: ['member'] },
    user_metadata: { full_name: fullName, phone }
  })
  if (error || !data.user) {
    throw createError(error?.code === 'email_exists'
      ? { statusCode: 409, statusMessage: 'Este e-mail já possui cadastro.' }
      : { statusCode: 502, statusMessage: 'Não foi possível criar a conta. Tente novamente.' })
  }

  const { error: profileError } = await admin.from('profiles').insert({ id: data.user.id, full_name: fullName, email, phone })
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id)
    throw createError({ statusCode: 500, statusMessage: 'Não foi possível registrar o perfil. O cadastro não foi criado.' })
  }
  return { email, password }
})
