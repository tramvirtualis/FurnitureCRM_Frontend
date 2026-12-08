import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  DEFAULT_COLOR_MODE,
  DEFAULT_THEME,
  isThemeId,
  type ColorMode,
  type ThemeId,
} from '@/theme/themes'

// Khóa localStorage; script trong index.html đọc cùng khóa để gắn theme trước khi React chạy
export const UI_STORAGE_KEY = 'furniture-crm-ui'

// Trạng thái giao diện cần nhớ qua các lần mở app
interface UiState {
  sidebarCollapsed: boolean
  theme: ThemeId
  colorMode: ColorMode
  toggleSidebar: () => void
  setTheme: (theme: ThemeId) => void
  setColorMode: (mode: ColorMode) => void
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      theme: DEFAULT_THEME,
      colorMode: DEFAULT_COLOR_MODE,
      toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
      setTheme: (theme) => set({ theme }),
      setColorMode: (colorMode) => set({ colorMode }),
    }),
    {
      name: UI_STORAGE_KEY,
      // Theme đã bị gỡ khỏi app thì quay về mặc định thay vì để trang không có màu
      merge: (persisted, current) => {
        const saved = (persisted ?? {}) as Partial<UiState>
        return {
          ...current,
          ...saved,
          theme: isThemeId(saved.theme) ? saved.theme : DEFAULT_THEME,
        }
      },
    },
  ),
)
