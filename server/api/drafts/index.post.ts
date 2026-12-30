import { createHash, randomBytes } from 'node:crypto'
import { validateAuthEmail } from '../../../app/utils/authFlow'
import { normalizePhone } from '../../../app/utils/cellContact'
import { validateBirthDate } from '../../../app/utils/birthdays'
import { requireRequester } from '../../utils/requester'
import { useSupabaseAdmin } from '../../utils/supabaseAdmin'

const MEMBER_LIMIT = 20

export default defineEventHandler(async (event) => {
  const { user, manager } = await requireRequester(event)
  const body = await readBody<Record<string, unknown>>(event)
  const text = (value: unknown, max: number) => String(value || '').trim().slice(0, max)
  const fullName = text(body?.fullName, 120)
  const email = text(body?.email, 254).toLowerCase()
  const birthDate = text(body?.birthDate, 10)
  const phone = normalizePhone(text(body?.phone, 30))
  if (fullName.length < 2 || (email && validateAuthEmail(email)) || validateBirthDate(birthDate) || phone === null) {
    throw createError({ statusCode: 400, statusMessage: 'Confira o nome, o e-mail, o telefone com DDD e a data de nascimento.' })
  }

  const admin = useSupabaseAdmin()
  const failure = () => createError({ statusCode: 502, statusMessage: 'Não foi possível gerar o link pessoal agora. Tente novamente.' })
  const waiting = await admin.from('member_approvals').select('user_id').eq('user_id', user.id).maybeSingle()
  if (waiting.error) throw failure()
  if (waiting.data) throw createError({ statusCode: 403, statusMessage: 'Seu cadastro ainda espera aprovação.' })
  await admin.from('member_drafts').delete().lt('expires_at', new Date().toISOString())
  if (!manager) {
    const { count, error } = await admin.from('member_drafts').select('token_hash', { count: 'exact', head: true }).eq('created_by', user.id)
    if (error) throw failure()
    if ((count || 0) >= MEMBER_LIMIT) throw createError({ statusCode: 429, statusMessage: 'Há muitos links pessoais em aberto. Espere alguns serem usados ou vencerem.' })
  }

  const token = randomBytes(32).toString('base64url')
  const { error } = await admin.from('member_drafts').insert({
    token_hash: createHash('sha256').update(token).digest('hex'),
    created_by: user.id,
    approved: manager,
    full_name: fullName,
    email: email || null,
    phone: phone || null,
    birth_date: birthDate || null
  })
  if (error) throw failure()
  return { token }
})
