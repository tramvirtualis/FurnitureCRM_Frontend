import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// Mặc định findBy / waitFor chỉ đợi 1 giây; khi nhiều file test chạy song song, lần render đầu
// của trang nặng (nhiều ô chọn) có thể chậm hơn thế dù trang không lỗi
configure({ asyncUtilTimeout: 3000 })
