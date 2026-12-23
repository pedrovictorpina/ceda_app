import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const dependencies = vi.hoisted(() => ({ admin: vi.fn() }))
vi.mock('../server/utils/supabaseAdmin', () => ({ useSupabaseAdmin: dependencies.admin }))
vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
const { default: handler } = await import('../server/api/drafts/complete.post')
vi.unstubAllGlobals()

function fixture(draft: { approved: boolean } | null, profileError: Error | null = null) {
  const createUser = vi.fn(async () => ({ data: { user: { id: 'new-member' } }, error: null }))
  const deleteUser = vi.fn(async () => ({ error: null }))
  const update = vi.fn()
  const query = {
    update: (values: object) => {
      update(values)
      return query
    },
    delete: () => query, select: () => query, eq: () => query, is: () => query, gt: () => query,
    maybeSingle: async () => ({ data: draft }), insert: async () => ({ error: profileError })
  }
  dependencies.admin.mockReturnValue({ auth: { admin: { createUser, deleteUser } }, from: () => query })
  return { createUser, deleteUser, update }
}
const run = () => (handler as unknown as (event: object) => Promise<{ approved: boolean }>)({})

beforeEach(() => {
  vi.stubGlobal('readBody', async () => ({
    token: 'token',
    form: { fullName: 'Ana Souza', email: 'ana@example.test', password: 'Senha1234', passwordConfirmation: 'Senha1234', acceptedPrivacy: true, approved: true, roles: ['administrator'] }
  }))
  vi.stubGlobal('createError', (input: object) => Object.assign(new Error('request failed'), input))
})
afterEach(() => vi.unstubAllGlobals())

describe('completing a started registration', () => {
  it('approves only what the management started, always as a member', async () => {
    const started = fixture({ approved: true })
    await run()
    expect(started.createUser).toHaveBeenCalledWith(expect.objectContaining({ app_metadata: { roles: ['member'] } }))
    const family = fixture({ approved: false })
    await run()
    expect(family.createUser).toHaveBeenCalledWith(expect.objectContaining({ app_metadata: {} }))
  })

  it('refuses a used or expired link', async () => {
    const { createUser } = fixture(null)
    await expect(run()).rejects.toMatchObject({ statusCode: 410 })
    expect(createUser).not.toHaveBeenCalled()
  })

  it('reopens the link when the profile cannot be saved', async () => {
    const { deleteUser, update } = fixture({ approved: true }, new Error('database failed'))
    await expect(run()).rejects.toMatchObject({ statusCode: 500 })
    expect(deleteUser).toHaveBeenCalledWith('new-member')
    expect(update).toHaveBeenLastCalledWith({ claimed_at: null })
  })
})
