import { storage } from '@/lib/storage'

type RequestInitWithRaw = RequestInit & { raw?: boolean }

async function request<T>(url: string, options: RequestInitWithRaw = {}): Promise<T> {
  const { raw, ...init } = options
  const token = storage.getToken()
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  }
  if (token) (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`

  const res = await fetch(url, { ...init, headers, credentials: 'include' })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    const msg = data?.message || 'حدث خطأ'
    throw new Error(msg)
  }
  return (raw ? data : data.data) as T
}

export const httpClient = {
  get: <T>(url: string, options?: RequestInitWithRaw) => request<T>(url, { ...options, method: 'GET' }),
  post: <T>(url: string, body?: unknown, options?: RequestInitWithRaw) =>
    request<T>(url, { ...options, method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  patch: <T>(url: string, body?: unknown, options?: RequestInitWithRaw) =>
    request<T>(url, { ...options, method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(url: string, body?: unknown, options?: RequestInitWithRaw) =>
    request<T>(url, { ...options, method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(url: string, options?: RequestInitWithRaw & { data?: unknown }) =>
    request<T>(url, {
      ...options,
      method: 'DELETE',
      body: options?.data ? JSON.stringify(options.data) : undefined,
    }),
}
