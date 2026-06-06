import { env } from '../../config/env'

interface SupabaseResponse<T> {
  data: T | null
  error: { message: string; code: string } | null
}

export async function supabaseFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<SupabaseResponse<T>> {
  const url = `${env.SUPABASE_URL}/rest/v1${path}`

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type':  'application/json',
      'apikey':        env.SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${env.SUPABASE_ANON_KEY}`,
      'Prefer':        'return=representation',
      ...(options.headers ?? {}),
    },
  })

  const body = await res.json().catch(() => null)

  if (!res.ok) {
    return { data: null, error: { message: body?.message ?? 'Erro Supabase', code: String(res.status) } }
  }

  return { data: body as T, error: null }
}
