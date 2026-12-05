# Furniture CRM · Frontend

Giao diện web cho nhân viên của CRM công ty nội thất: bán lẻ sản phẩm và làm nội thất trọn gói theo dự án.
Dùng cho các vai trò quản trị, quản lý, kinh doanh và thiết kế; dữ liệu lấy từ backend REST `/api/v1`.

Backend: [FurnitureCRM_Backend](https://github.com/tramvirtualis/FurnitureCRM_Backend)

## Stack

- React 19, TypeScript (strict), Vite, npm
- React Router, TanStack Query, axios, Zustand
- react-hook-form + zod
- Tailwind CSS 4, shadcn/ui, Recharts, dayjs
- ESLint, Prettier, Vitest + Testing Library

## Chạy local

1. Chạy backend trước (xem README của repo backend), mặc định ở `http://localhost:8080`.
   Để trống `VITE_API_URL` thì dev server tự chuyển `/api` sang backend (đổi đích bằng `VITE_PROXY_TARGET`).
2. Cài và chạy frontend:

```bash
cp .env.example .env      # để trống VITE_API_URL khi chạy local
npm install
npm run dev              # http://localhost:5173
```

Các lệnh khác: `npm run lint`, `npm test`, `npm run build`, `npm run format`.

## Demo

_Chưa có._

## Ảnh màn hình

_Chưa có._
