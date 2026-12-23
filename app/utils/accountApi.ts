export async function accountApi<T>(path: string, body: object = {}): Promise<T> {
  const { $supabase } = useNuxtApp()
  const session = (await $supabase?.auth.getSession())?.data.session
  return await $fetch<T>(path, {
    method: 'POST',
    headers: session ? { Authorization: `Bearer ${session.access_token}` } : {},
    body
  })
}

export function accountApiError(error: unknown, fallback: string): string {
  return (error as { data?: { statusMessage?: string } } | null)?.data?.statusMessage || fallback
}
