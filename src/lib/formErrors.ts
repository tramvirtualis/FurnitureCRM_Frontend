import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { getProblemDetail } from '@/lib/apiClient'

type CodeMapping<T extends FieldValues> = Record<
  string,
  { field: Path<T> | 'root'; message: string }
>

/**
 * Gắn lỗi backend vào form:
 * - VALIDATION_FAILED: lỗi theo từng trường mà form có (kể cả trường trong mảng, ví dụ variants.0.sku)
 * - mã lỗi có trong `byCode`: hiện ở trường được chỉ định
 * - còn lại: hiện chung ở `root`
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  byCode: CodeMapping<T> = {},
) {
  const problem = getProblemDetail(error)
  if (!problem) {
    setError('root', { message: 'Không kết nối được máy chủ. Vui lòng thử lại sau.' })
    return
  }

  if (problem.code === 'VALIDATION_FAILED' && problem.errors?.length) {
    let matched = false
    for (const { field: rawField, message } of problem.errors) {
      // Backend ghi trường trong mảng dạng variants[0].sku; react-hook-form dùng variants.0.sku
      const field = rawField.replace(/\[(\d+)\]/g, '.$1')
      if ((fields as readonly string[]).includes(field)) {
        setError(field as Path<T>, { message })
        matched = true
      }
    }
    if (matched) return
  }

  const mapped = byCode[problem.code]
  if (mapped) {
    setError(mapped.field, { message: mapped.message })
    return
  }
  setError('root', { message: problem.detail ?? 'Thao tác không thành công.' })
}
