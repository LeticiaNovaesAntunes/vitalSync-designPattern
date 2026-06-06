import { env } from '../../config/env'

declare const fetch: any

interface SupabaseAuthResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  token_type?: string
  user?: any
  error?: { message: string }
}

async function authRequest(path: string, body: string, headers: Record<string, string>) {
  const res = await fetch(`${env.SUPABASE_URL}${path}`, {
    method: 'POST',
    headers: {
      ...headers,
      apikey: env.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.SUPABASE_ANON_KEY}`,
    },
    body,
  })

  const response = await res.json().catch(() => null)
  if (!res.ok) {
    const message = response?.error?.message ?? response?.message ?? 'Erro na autenticação Supabase'
    throw new Error(message)
  }

  return response as SupabaseAuthResponse
}

export async function signUpWithEmailAndPassword(email: string, password: string) {
  return authRequest(
    '/auth/v1/signup',
    JSON.stringify({ email, password }),
    {
      'Content-Type': 'application/json',
    },
  )
}

export async function signInWithEmailAndPassword(email: string, password: string) {
  const body = `grant_type=password&email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`

  return authRequest('/auth/v1/token', body, {
    'Content-Type': 'application/x-www-form-urlencoded',
  })
}
