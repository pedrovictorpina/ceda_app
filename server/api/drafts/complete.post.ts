import { createHash } from 'node:crypto'
import { normalizePhone } from '../../../app/utils/cellContact'
import { validateRegistration, type RegistrationInput } from '../../../app/utils/registration'
import { useSupabaseAdmin } from '../../utils/supabaseAdmin'

/** Só com o token, devolve os dados já preenchidos; com o formulário, cria a conta e encerra o link. */
export default defineEventHandler(async (event) => {
  const body = await readBody<{ token?: unknown, form?: Partial<RegistrationInput> }>(event)
  const admin = useSupabaseAdmin()
  const hash = createHash('sha256').update(String(body?.token || '')).digest('hex')
  const invalid = () => createError({ statusCode: 410, statusMessage: 'Este link expirou ou já foi usado.' })

  if (!body?.form) {
    const { data } = await admin.from('member_drafts').select('full_name, email, phone, birth_date')
      .eq('token_hash', hash).is('claimed_at', null).gt('expires_at', new Date().toISOString()).maybeSingle()
    if (!data) throw invalid()
    return { fullName: data.full_name, email: data.email || '', phone: data.phone || '', birthDate: data.birth_date || '' }
  }

  const text = (value: unknown) => String(value || '').trim()
  const form: RegistrationInput = {
    fullName: text(body.form.fullName).slice(0, 120),
    email: text(body.form.email).toLowerCase(),
    phone: text(body.form.phone),
    password: String(body.form.password || ''),
    passwordConfirmation: String(body.form.passwordConfirmation || ''),
    acceptedPrivacy: body.form.acceptedPrivacy === true,
    birthDate: text(body.form.birthDate),
    birthdayGreetingsOptIn: body.form.birthdayGreetingsOptIn === true
  }
  const problem = Object.values(validateRegistration(form))[0]
  if (problem) throw createError({ statusCode: 400, statusMessage: problem })

  const { data: draft } = await admin.from('member_drafts').update({ claimed_at: new Date().toISOString() })
    .eq('token_hash', hash).is('claimed_at', null).gt('expires_at', new Date().toISOString()).select('approved').maybeSingle()
  if (!draft) throw invalid()
  const release = () => admin.from('member_drafts').update({ claimed_at: null }).eq('token_hash', hash)

  const { data, error } = await admin.auth.admin.createUser({
    email: form.email,
    password: form.password,
    email_confirm: true,
    app_metadata: draft.approved ? { roles: ['member'] } : {},
    user_metadata: { full_name: form.fullName }
  })
  if (error || !data.user) {
    await release()
    throw createError(error?.code === 'email_exists'
      ? { statusCode: 409, statusMessage: 'Este e-mail já possui cadastro.' }
      : { statusCode: 502, statusMessage: 'Não foi possível criar a conta. Tente novamente.' })
  }

  const { error: profileError } = await admin.from('profiles').insert({
    id: data.user.id,
    full_name: form.fullName,
    email: form.email,
    phone: normalizePhone(form.phone) || null,
    birth_date: form.birthDate || null,
    ...(form.birthdayGreetingsOptIn ? { birthday_greetings_opt_in: true } : {})
  })
  if (profileError) {
    await admin.auth.admin.deleteUser(data.user.id)
    await release()
    throw createError({ statusCode: 500, statusMessage: 'Não foi possível registrar o perfil. O cadastro não foi criado.' })
  }
  await admin.from('member_drafts').delete().eq('token_hash', hash)
  return { approved: draft.approved }
})
