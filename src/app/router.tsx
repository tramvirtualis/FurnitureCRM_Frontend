import { createBrowserRouter, type RouteObject } from 'react-router'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth'
import AppLayout from '@/layouts/AppLayout'
import AuthLayout from '@/layouts/AuthLayout'
import AccountPage from '@/pages/AccountPage'
import CustomerDetailPage from '@/pages/CustomerDetailPage'
import CustomersPage from '@/pages/CustomersPage'
import DashboardPage from '@/pages/DashboardPage'
import LoginPage from '@/pages/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import ProductsPage from '@/pages/ProductsPage'
import TeamsPage from '@/pages/TeamsPage'
import UsersPage from '@/pages/UsersPage'

// Trang quản lý nhân viên, nhóm: ADMIN quản lý, MANAGER chỉ xem nhóm mình
const MANAGEMENT_ROLES = ['ADMIN', 'MANAGER'] as const

// Tách riêng mảng route để test dựng lại bằng createMemoryRouter
export const routes: RouteObject[] = [
  {
    element: (
      <GuestOnly>
        <AuthLayout />
      </GuestOnly>
    ),
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'customers', element: <CustomersPage /> },
      { path: 'customers/:id', element: <CustomerDetailPage /> },
      { path: 'products', element: <ProductsPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      {
        path: 'users',
        element: (
          <RequireRole roles={MANAGEMENT_ROLES}>
            <UsersPage />
          </RequireRole>
        ),
      },
      {
        path: 'teams',
        element: (
          <RequireRole roles={MANAGEMENT_ROLES}>
            <TeamsPage />
          </RequireRole>
        ),
      },
      { path: 'account', element: <AccountPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]

export const router = createBrowserRouter(routes)
