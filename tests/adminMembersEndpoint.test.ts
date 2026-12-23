import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const dependencies = vi.hoisted(() => ({ admin: vi.fn(), verifier: vi.fn() }))
vi.mock('../server/utils/supabaseAdmin', () => ({ useSupabaseAdmin: dependencies.admin, useSupabaseTokenVerifier: dependencies.verifier }))
vi.stubGlobal('defineEventHandler', (handler: unknown) => handler)
const { default: handler } = await import('../server/api/admin/members.post')
vi.unstubAllGlobals()

function fixture(roles = ['pastor'], profileError: Error | null = null) {
  const createUser = vi.fn(async () => ({ data: { user: { id: 'new-member' } }, error: null }))
  const deleteUser = vi.fn(async () => ({ error: null }))
  const insert = vi.fn(async () => ({ error: profileError }))
  dependencies.verifier.mockReturnValue({ auth: { getUser: async () => ({ data: { user: { app_metadata: { roles } } } }) } })
  dependencies.admin.mockReturnValue({ auth: { admin: { createUser, deleteUser } }, from: () => ({ insert }) })
  return { createUser, deleteUser, insert }
}
const run = () => (handler as unknown as (event: object) => Promise<{ email: string, password: string }>)({})

beforeEach(() => {
  vi.stubGlobal('getHeader', () => 'Bearer token')
  vi.stubGlobal('readBody', async () => ({ fullName: ' Ana Souza ', email: 'ANA@example.test', roles: ['administrator'] }))
  vi.stubGlobal('createError', (input: object) => Object.assign(new Error('request failed'), input))
})
afterEach(() => vi.unstubAllGlobals())

describe('member creation by the management', () => {
  it('creates an approved account limited to the member role', async () => {
    const { createUser, insert } = fixture()
    const access = await run()
    expect(access.email).toBe('ana@example.test')
    expect(createUser).toHaveBeenCalledWith(expect.objectContaining({ password: access.password, app_metadata: { roles: ['member'] } }))
    expect(insert).toHaveBeenCalledWith({ id: 'new-member', full_name: 'Ana Souza', email: 'ana@example.test', phone: null })
  })

  it('refuses requesters outside the management', async () => {
    const { createUser } = fixture(['cashier'])
    await expect(run()).rejects.toMatchObject({ statusCode: 403 })
    expect(createUser).not.toHaveBeenCalled()
  })

  it('removes the new account when its profile cannot be saved', async () => {
    const { deleteUser } = fixture(['administrator'], new Error('database failed'))
    await expect(run()).rejects.toMatchObject({ statusCode: 500 })
    expect(deleteUser).toHaveBeenCalledWith('new-member')
  })
})
