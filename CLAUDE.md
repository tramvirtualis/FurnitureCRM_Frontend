# CLAUDE.md · furniture-crm-frontend

Quy ước cho mọi agent và người làm việc trong repo này. Đọc hết trước khi sửa code.
Khi có mâu thuẫn giữa file này và yêu cầu trong một task, hỏi lại thay vì tự chọn.

## 1. Project là gì

Giao diện web cho nhân viên của một CRM công ty nội thất có 2 mảng:

- **Bán lẻ**: khách mua sản phẩm có sẵn tại showroom hoặc online.
- **Dự án trọn gói**: khảo sát → thiết kế → báo giá → hợp đồng → sản xuất → lắp đặt → bàn giao.

Người dùng có 4 vai trò: ADMIN, MANAGER, SALE, DESIGNER.
Backend Spring Boot ở repo riêng `furniture-crm-backend`; API ở `VITE_API_URL`; để trống khi chạy local thì gọi `/api/v1` qua proxy của Vite tới `http://localhost:8080`,
tài liệu OpenAPI ở `/v3/api-docs` và Swagger UI ở `/swagger-ui.html` của backend.

## 2. Lệnh thường dùng

```bash
npm run dev         # chạy dev server ở http://localhost:5173
npm run lint        # ESLint
npm run format      # Prettier (CI chạy npm run format:check)
npm test            # Vitest, chạy một lần
npm run build       # kiểm tra kiểu (tsc -b) rồi build
```

## 3. Cấu trúc mỗi tính năng

Mỗi tính năng nằm trong `src/features/<feature>/`:

```
api.ts         hàm gọi API qua lib/apiClient.ts, trả về dữ liệu đã có kiểu
hooks.ts       hook TanStack Query (useXxxQuery, useXxxMutation) bọc các hàm trong api.ts
components/    component riêng của tính năng
schemas.ts     schema zod cho form
types.ts       kiểu dữ liệu khớp DTO backend
index.ts       chỉ export những gì nơi khác cần dùng
```

Code dùng chung: `components/ui` (shadcn), `components/common` (LoadingState, EmptyState, ErrorState),
`lib/` (apiClient, queryClient, format, utils), `stores/`, `types/`. Trang ghép từ tính năng nằm ở `pages/`.

## 4. Quy tắc

- TypeScript strict, **không dùng `any`** (lint báo lỗi). Dữ liệu chưa rõ kiểu dùng `unknown` rồi thu hẹp.
- Import bằng alias `@/` thay cho đường dẫn tương đối dài.
- **Gọi API chỉ qua `lib/apiClient.ts`**. Không tạo axios instance khác, không gọi `fetch` trực tiếp.
- Dữ liệu server dùng **TanStack Query**, không copy vào Zustand.
- Zustand chỉ cho state giao diện và phiên đăng nhập (`stores/authStore.ts`).

## 5. Form

- Dùng react-hook-form + zod (`@hookform/resolvers/zod`).
  `useForm` luôn đặt `mode: 'onTouched'`: kiểm khi rời ô, sau đó kiểm ngay khi sửa; không báo lỗi lúc đang gõ dở.
  Ô có định dạng dễ sai (số điện thoại, email) hiện dấu tích khi đã đúng (`FormField valid`).
- Schema zod khớp DTO backend: xem `/v3/api-docs` của backend trước khi viết.
- Lỗi backend trả ProblemDetail có trường `code`; lấy bằng `getProblemDetail(error)` trong `lib/apiClient.ts`
  và hiển thị theo `code` (lỗi `VALIDATION_FAILED` có mảng `errors` theo từng trường, gắn vào form bằng `setError`).

## 6. Giao diện

- Mỗi trang có đủ trạng thái **loading, rỗng, lỗi** (dùng các component trong `components/common`).
- Tiền hiển thị bằng `formatVND`; ngày giờ bằng `formatDateTime` (dayjs, múi giờ Asia/Ho_Chi_Minh), cả hai ở `lib/format.ts`.
- Không tự tính tổng tiền để gửi lên backend; backend là nơi tính.
- Danh sách **luôn phân trang theo API** (`page`, `size`, tối đa 100), không tải hết rồi lọc ở trình duyệt.
- Component giao diện cơ bản lấy từ shadcn (`npx shadcn@latest add <ten>`), không tự viết lại.
- **Màu chỉ dùng tên theo ý nghĩa** (`bg-primary`, `text-heading`, `bg-success-soft`...) khai báo ở `src/styles/tokens.css`.
  Không dùng màu Tailwind mặc định (`text-green-700`), mã hex hay `var(--brand-*)` trong component;
  `src/theme/tokens.test.ts` sẽ báo lỗi. Thiếu ý nghĩa nào thì thêm biến vào `tokens.css` (cả khối `.dark`) và `index.css`.
- Thêm theme: tạo `src/styles/themes/<ten>.css` chỉ khai báo `--brand-50…900` và `--neutral-0…950`,
  import trong `index.css`, thêm vào `src/theme/themes.ts`. Theme và chế độ sáng/tối lưu ở `stores/uiStore.ts`.

## 7. Test

- Vitest + Testing Library cho component và hook quan trọng; file test đặt cạnh file được test (`*.test.ts(x)`).
- Tìm phần tử theo role và nội dung người dùng thấy, không theo class CSS.
- **Không xóa test, không `skip`, không tắt rule lint** để CI xanh. Test fail mà không sửa được thì dừng lại và báo.

## 8. Git

- Nhánh: `feat/<ten>`, `fix/<ten>`, `chore/<ten>`. Không commit thẳng vào `main`.
- Commit theo Conventional Commits: `feat(customers): add customer list page`. Commit nhỏ, mỗi commit build được.
- **Agent không tự push và không tự merge.** Dừng lại để người review.

## 9. Cách agent làm việc trong repo này

1. Đọc file này và các file liên quan trước khi sửa.
2. Chỉ làm đúng phạm vi task. Thấy vấn đề ngoài phạm vi thì ghi lại, không tự sửa.
3. Không thêm thư viện mới nếu chưa nêu lý do.
4. Chạy `npm run lint && npm test && npm run build` trước khi báo xong, sửa đến khi xanh.
5. Kết thúc bằng tóm tắt: đã làm gì, đã chạy lệnh gì, còn gì chưa làm hoặc cần người quyết định.
