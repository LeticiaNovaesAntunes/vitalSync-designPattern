import { getToken } from './session';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3333';

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  auth?: boolean;
}

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export async function api<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false } = options;

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {

    const fieldErrors = extractIssues(data?.issues);
    const message = fieldErrors
      ? `${data?.message ?? 'Validação falhou'}\n${fieldErrors}`
      : data?.message ?? 'Erro na requisição';
    throw new ApiError(message, res.status);
  }

  return data as T;
}

function extractIssues(issues: any): string | null {
  if (!issues || typeof issues !== 'object') return null;
  const lines: string[] = [];
  for (const key of Object.keys(issues)) {
    if (key === '_errors') continue;
    const errs = issues[key]?._errors;
    if (Array.isArray(errs) && errs.length) lines.push(`• ${key}: ${errs.join(', ')}`);
  }
  return lines.length ? lines.join('\n') : null;
}
