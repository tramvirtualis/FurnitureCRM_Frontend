// Lỗi backend trả theo RFC 7807 (ProblemDetail), có thêm `code` để xử lý theo mã
export interface ProblemDetail {
  type?: string
  title?: string
  status: number
  detail?: string
  instance?: string
  code: string
  errors?: { field: string; message: string }[]
}

// Trang dữ liệu của Spring (Pageable)
export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}
