import type { WebResponse } from '../types'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
const TOKEN_KEY = 'storee_token'

export class ApiError extends Error {
  status: number
  detail: string

  constructor(message: string, status: number, detail = '') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setToken(token: string) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // localStorage can be unavailable in private mode; request still works for guests.
  }
}

type QueryValue = string | number | boolean | null | undefined

export function withQuery(path: string, params: Record<string, QueryValue>) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue
    search.set(key, String(value))
  }
  const qs = search.toString()
  return qs ? `${path}?${qs}` : path
}

interface RequestOptions {
  method?: string
  body?: unknown
  formData?: FormData
  signal?: AbortSignal
  auth?: boolean
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, formData, signal, auth = true } = options
  const headers: Record<string, string> = { Accept: 'application/json' }

  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let payload: BodyInit | undefined
  if (formData) {
    payload = formData
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers,
      body: payload,
      signal,
    })
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error
    throw new ApiError(
      'Tidak bisa terhubung ke server Storee. Pastikan backend berjalan di http://localhost:23001.',
      0,
    )
  }

  const text = await response.text()
  let parsed: WebResponse<T> | null = null
  if (text) {
    try {
      parsed = JSON.parse(text) as WebResponse<T>
    } catch {
      parsed = null
    }
  }

  if (!response.ok) {
    const message =
      parsed?.error_message ||
      (response.status === 429
        ? 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.'
        : response.status >= 500
          ? 'Server sedang bermasalah. Coba lagi sebentar.'
          : `Permintaan gagal (HTTP ${response.status}).`)
    throw new ApiError(message, response.status, parsed?.error_detail || '')
  }

  if (parsed && typeof parsed === 'object' && 'data' in parsed) {
    return parsed.data
  }
  return (parsed ?? (text as unknown)) as T
}

export const api = {
  get<T>(path: string, signal?: AbortSignal) {
    return apiFetch<T>(path, { signal })
  },
  post<T>(path: string, body?: unknown, opts: { auth?: boolean } = {}) {
    return apiFetch<T>(path, { method: 'POST', body, auth: opts.auth ?? true })
  },
  put<T>(path: string, body?: unknown) {
    return apiFetch<T>(path, { method: 'PUT', body })
  },
  patch<T>(path: string, body?: unknown) {
    return apiFetch<T>(path, { method: 'PATCH', body })
  },
  delete<T>(path: string) {
    return apiFetch<T>(path, { method: 'DELETE' })
  },
  upload<T>(path: string, formData: FormData) {
    return apiFetch<T>(path, { method: 'POST', formData })
  },
}

export function errorMessage(error: unknown) {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return 'Terjadi kesalahan. Coba lagi.'
}
