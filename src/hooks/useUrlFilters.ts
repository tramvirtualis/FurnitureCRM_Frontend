import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'

const SEARCH_DELAY_MS = 300

/**
 * Bộ lọc và trang của một danh sách nằm trên URL (?q=&...&page=), để bấm Back, tải lại hay gửi link vẫn giữ nguyên.
 * Trên URL trang đếm từ 1 cho dễ đọc; `page` trả ra đếm từ 0 như API.
 */
export function useUrlFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = Math.max(0, (Number(searchParams.get('page')) || 1) - 1)

  // Đổi bộ lọc nào cũng quay về trang đầu, trừ khi chính `page` được truyền vào
  const update = useCallback(
    (changes: Record<string, string | undefined>) =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (!('page' in changes)) next.delete('page')
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value)
            else next.delete(key)
          }
          return next
        },
        { replace: true },
      ),
    [setSearchParams],
  )

  const setPage = (next: number) => update({ page: next > 0 ? String(next + 1) : undefined })
  const clear = () => setSearchParams({}, { replace: true })

  return { get: (key: string) => searchParams.get(key) ?? '', page, update, setPage, clear }
}

/**
 * Ô tìm kiếm: hiện chữ ngay khi gõ, nhưng chỉ ghi lên URL (và gọi API) khi ngừng gõ một lúc.
 */
export function useSearchInput(committed: string, onCommit: (value: string) => void) {
  const [keyword, setKeyword] = useState(committed)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const change = (value: string) => {
    setKeyword(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => onCommit(value.trim()), SEARCH_DELAY_MS)
  }
  const reset = () => {
    clearTimeout(timer.current)
    setKeyword('')
  }

  return { keyword, change, reset }
}
