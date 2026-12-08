import { act, renderHook } from '@testing-library/react'
import { useUiStore } from '@/stores/uiStore'
import { useApplyTheme } from './useApplyTheme'

// jsdom không có matchMedia; giả lập máy đang để chế độ tối hoặc sáng
function mockSystemDark(dark: boolean) {
  const listeners = new Set<() => void>()
  const media = {
    matches: dark,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }
  vi.stubGlobal('matchMedia', () => media)
  return {
    change: (next: boolean) => {
      media.matches = next
      listeners.forEach((listener) => listener())
    },
  }
}

describe('useApplyTheme', () => {
  const root = document.documentElement

  beforeEach(() => {
    useUiStore.setState({ theme: 'ridge', colorMode: 'light' })
    root.classList.remove('dark')
    delete root.dataset.theme
  })
  afterEach(() => vi.unstubAllGlobals())

  it('gắn theme và chế độ sáng, tối đã chọn lên thẻ html', () => {
    renderHook(() => useApplyTheme())
    expect(root.dataset.theme).toBe('ridge')
    expect(root).not.toHaveClass('dark')

    act(() => useUiStore.getState().setColorMode('dark'))
    expect(root).toHaveClass('dark')
    expect(root.style.colorScheme).toBe('dark')
  })

  it('chế độ theo máy đổi ngay khi người dùng đổi cài đặt hệ điều hành', () => {
    const system = mockSystemDark(false)
    useUiStore.setState({ colorMode: 'system' })
    renderHook(() => useApplyTheme())
    expect(root).not.toHaveClass('dark')

    act(() => system.change(true))
    expect(root).toHaveClass('dark')
  })

  it('theme đã lưu nhưng không còn trong app thì quay về mặc định', async () => {
    localStorage.setItem(
      'furniture-crm-ui',
      JSON.stringify({ state: { theme: 'theme-da-xoa', colorMode: 'light' }, version: 0 }),
    )
    await useUiStore.persist.rehydrate()
    expect(useUiStore.getState().theme).toBe('ridge')
    localStorage.removeItem('furniture-crm-ui')
  })
})
