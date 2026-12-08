import { Outlet } from 'react-router'
import BrandMark from '@/components/brand/BrandMark'
import RidgeLines from '@/components/brand/RidgeLines'

// Trang đăng nhập: thẻ đăng nhập trên nền các lớp núi
export default function AuthLayout() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden p-4">
      <RidgeLines className="absolute inset-x-0 bottom-0 h-[45vh] w-full opacity-70" />
      <div className="relative z-10 flex w-full max-w-sm flex-col items-center gap-6">
        <BrandMark className="text-3xl" />
        <div className="w-full">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
