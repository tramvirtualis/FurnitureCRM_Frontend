/// <reference types="vite/client" />

interface ImportMetaEnv {
  // Địa chỉ đầy đủ của API. Để trống khi chạy local: dùng /api/v1 qua proxy của Vite
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
