import { useEffect } from 'react'
import { useUiStore } from '@/stores/uiStore'
import type { ColorMode } from './themes'

const DARK_QUERY = '(prefers-color-scheme: dark)'

const prefersDark = () =>
  typeof window.matchMedia === 'function' && window.matchMedia(DARK_QUERY).matches

export const isDark = (mode: ColorMode) => mode === 'dark' || (mode === 'system' && prefersDark())

/**
 * Gắn theme (data-theme) và chế độ tối (class dark) lên <html> theo lựa chọn đã lưu.
 * Phải gắn ở <html>: màu theo ý nghĩa trong tokens.css được tính tại đó.
 * Chế độ "system" đổi theo máy ngay khi người dùng đổi cài đặt hệ điều hành.
 */
export function useApplyTheme() {
  const theme = useUiStore((state) => state.theme)
  const colorMode = useUiStore((state) => state.colorMode)

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    const apply = () => {
      const dark = isDark(colorMode)
      root.classList.toggle('dark', dark)
      root.style.colorScheme = dark ? 'dark' : 'light'
    }
    apply()

    if (colorMode !== 'system' || typeof window.matchMedia !== 'function') return
    const media = window.matchMedia(DARK_QUERY)
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme, colorMode])
}
