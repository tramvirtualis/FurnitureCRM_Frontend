import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios'

// Lỗi axios giống backend trả về: ProblemDetail có `code`
export function problemError(status: number, code: string, extra: Record<string, unknown> = {}) {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, {
    status,
    statusText: '',
    headers: {},
    config,
    data: { status, code, detail: 'Lỗi từ backend', ...extra },
  })
}
