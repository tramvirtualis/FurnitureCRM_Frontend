import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios'
import { apiClient, assetUrl, AUTH_PATHS } from '@/lib/apiClient'
import { useAuthStore } from '@/stores/authStore'
import { problemError } from '@/test/problem'

type Handler = (config: InternalAxiosRequestConfig) => Promise<unknown>

// Thay adapter của axios để giả lập backend, ghi lại các request đã gửi
function fakeBackend(handler: Handler) {
  const calls: InternalAxiosRequestConfig[] = []
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config)
    try {
      const data = await handler(config)
      return { data, status: 200, statusText: 'OK', headers: {}, config }
    } catch (error) {
      // Như axios thật: lỗi trả về luôn gắn request gốc
      if (error instanceof AxiosError) {
        error.config = config
        if (error.response) error.response.config = config
      }
      throw error
    }
  }
  apiClient.defaults.adapter = adapter
  return calls
}

const authHeader = (config: InternalAxiosRequestConfig) => String(config.headers.Authorization)

describe('apiClient', () => {
  const originalAdapter = apiClient.defaults.adapter

  beforeEach(() => useAuthStore.getState().setTokens('old-access', 'old-refresh'))
  afterEach(() => {
    apiClient.defaults.adapter = originalAdapter
    useAuthStore.getState().clearSession()
  })

  it('gắn access token vào header của request', async () => {
    const calls = fakeBackend(async () => ({ ok: true }))

    await apiClient.get('/users/me')

    expect(authHeader(calls[0]!)).toBe('Bearer old-access')
  })

  it('tự làm mới token một lần rồi gửi lại request khi access token hết hạn', async () => {
    const calls = fakeBackend(async (config) => {
      if (config.url === AUTH_PATHS.refresh) {
        return { accessToken: 'new-access', refreshToken: 'new-refresh' }
      }
      if (authHeader(config) === 'Bearer old-access') throw problemError(401, 'UNAUTHORIZED')
      return { email: 'sale@mocan.vn' }
    })

    const { data } = await apiClient.get('/users/me')

    expect(data).toEqual({ email: 'sale@mocan.vn' })
    expect(calls.map((c) => c.url)).toEqual(['/users/me', AUTH_PATHS.refresh, '/users/me'])
    expect(authHeader(calls[2]!)).toBe('Bearer new-access')
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    })
  })

  it('chỉ gọi refresh một lần khi nhiều request cùng hết hạn', async () => {
    const calls = fakeBackend(async (config) => {
      if (config.url === AUTH_PATHS.refresh) {
        return { accessToken: 'new-access', refreshToken: 'new-refresh' }
      }
      if (authHeader(config) === 'Bearer old-access') throw problemError(401, 'UNAUTHORIZED')
      return { ok: true }
    })

    await Promise.all([apiClient.get('/a'), apiClient.get('/b'), apiClient.get('/c')])

    expect(calls.filter((c) => c.url === AUTH_PATHS.refresh)).toHaveLength(1)
  })

  it('xóa phiên khi refresh token cũng hết hạn', async () => {
    fakeBackend(async (config) => {
      if (config.url === AUTH_PATHS.refresh) throw problemError(401, 'INVALID_REFRESH_TOKEN')
      throw problemError(401, 'UNAUTHORIZED')
    })

    await expect(apiClient.get('/users/me')).rejects.toThrow()

    expect(useAuthStore.getState()).toMatchObject({ accessToken: null, refreshToken: null })
  })

  it('không xóa phiên khi đăng nhập sai mật khẩu', async () => {
    useAuthStore.getState().clearSession()
    fakeBackend(async () => {
      throw problemError(401, 'INVALID_CREDENTIALS')
    })

    await expect(apiClient.post(AUTH_PATHS.login, {})).rejects.toThrow()

    expect(useAuthStore.getState().refreshToken).toBeNull()
  })
})

describe('assetUrl', () => {
  const IMAGE = '/api/v1/product-images/a.jpg'

  afterEach(() => vi.unstubAllEnvs())

  it('backend khác origin thì ghép origin của backend', () => {
    vi.stubEnv('VITE_API_URL', 'https://api.mocan.vn/api/v1')
    expect(assetUrl(IMAGE)).toBe('https://api.mocan.vn/api/v1/product-images/a.jpg')
  })

  it('gọi qua proxy cùng origin thì giữ đường dẫn tương đối', () => {
    vi.stubEnv('VITE_API_URL', '')
    expect(assetUrl(IMAGE)).toBe(IMAGE)
  })
})
