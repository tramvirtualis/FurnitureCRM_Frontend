import type { Customer } from './types'

// Một mục của hồ sơ khách; focusId là ô trong form sửa khách để điền mục còn thiếu
export type CustomerProfileItem = { label: string; done: boolean; focusId?: string }

// Mục bắt buộc khi tạo khách luôn có nên được tính là xong: hồ sơ không bao giờ bắt đầu từ 0,
// nhưng chỉ đếm dữ liệu thật
export function customerProfileItems(customer: Customer): CustomerProfileItem[] {
  return [
    { label: 'Họ tên', done: true },
    { label: 'Số điện thoại', done: true },
    { label: 'Nguồn khách', done: true },
    { label: 'Email', done: !!customer.email, focusId: 'email' },
    { label: 'Địa chỉ giao hàng', done: !!customer.address, focusId: 'address' },
    { label: 'Người phụ trách', done: customer.ownerId !== null, focusId: 'ownerId' },
  ]
}
