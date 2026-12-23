import { validateAuthEmail } from '../../../app/utils/authFlow'
import { requireRequester } from '../../utils/requester'
import { useSupabaseAdmin, useSupabaseTokenVerifier } from '../../utils/supabaseAdmin'

/** Sem corpo, só iguala o e-mail do perfil ao do login; a gestão troca na hora e o membro confirma por e-mail. */
export default defineEventHandler(async (event) => {
  const { user, manager } = await requireRequester(event)
  const body = await readBody<{ email?: unknown, password?: unknown }>(event)
  const admin = useSupabaseAdmin()
  let email = user.email || ''

  if (body?.email) {
    const requested = String(body.email).trim().toLowerCase()
    if (validateAuthEmail(requested)) throw createError({ statusCode: 400, statusMessage: 'Informe um e-mail válido.' })
    const { error: passwordError } = await useSupabaseTokenVerifier().auth.signInWithPassword({ email, password: String(body.password || '') })
    if (passwordError) throw createError({ statusCode: 400, statusMessage: 'A senha atual não confere.' })
    if (!manager) return { changed: false }
    // O Supabase responde com erro genérico quando o e-mail já existe.
    const { data: taken } = await admin.from('profiles').select('id').eq('email_normalized', requested).neq('id', user.id).maybeSingle()
    if (taken) throw createError({ statusCode: 409, statusMessage: 'Este e-mail já possui cadastro.' })
    const { error } = await admin.auth.admin.updateUserById(user.id, { email: requested, email_confirm: true })
    if (error) throw createError({ statusCode: 502, statusMessage: 'Não foi possível trocar o e-mail. Confira se ele já não é usado em outra conta.' })
    email = requested
  }

  const { error } = await admin.from('profiles').update({ email }).eq('id', user.id)
  if (error) throw createError({ statusCode: 500, statusMessage: 'O e-mail de acesso mudou, mas o perfil não foi atualizado. Entre novamente.' })
  return { changed: true }
})
