import { createBrowserRouter, type RouteObject } from 'react-router'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth'
import { ORDER_ROLES } from '@/features/orders'
import AppLayout from '@/layouts/AppLayout'
import AuthLayout from '@/layouts/AuthLayout'
import AccountPage from '@/pages/AccountPage'
import CustomerDetailPage from '@/pages/CustomerDetailPage'
import CustomersPage from '@/pages/CustomersPage'
import DashboardPage from '@/pages/DashboardPage'
import InventoryPage from '@/pages/InventoryPage'
import LoginPage from '@/pages/LoginPage'
import NotFoundPage from '@/pages/NotFoundPage'
import OrderDetailPage from '@/pages/OrderDetailPage'
import OrderFormPage from '@/pages/OrderFormPage'
import OrdersPage from '@/pages/OrdersPage'
import ProductAttributesPage from '@/pages/ProductAttributesPage'
import ProductDetailPage from '@/pages/ProductDetailPage'
import ProductsPage from '@/pages/ProductsPage'
import ProjectDetailPage from '@/pages/ProjectDetailPage'
import ProjectsPage from '@/pages/ProjectsPage'
import StockMovementsPage from '@/pages/StockMovementsPage'
import StoresPage from '@/pages/StoresPage'
import TeamsPage from '@/pages/TeamsPage'
import UsersPage from '@/pages/UsersPage'
import WarehousesPage from '@/pages/WarehousesPage'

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
      // Mọi vai trò; backend chỉ trả dự án trong phạm vi (DESIGNER: dự án được giao)
      { path: 'projects', element: <ProjectsPage /> },
      { path: 'projects/:id', element: <ProjectDetailPage /> },
      ...[
        { path: 'orders', element: <OrdersPage /> },
        { path: 'orders/new', element: <OrderFormPage /> },
        { path: 'orders/:id', element: <OrderDetailPage /> },
        { path: 'orders/:id/edit', element: <OrderFormPage /> },
      ].map((route) => ({
        ...route,
        // Nhân viên thiết kế không làm đơn bán lẻ (backend cũng chặn)
        element: <RequireRole roles={ORDER_ROLES}>{route.element}</RequireRole>,
      })),
      { path: 'products', element: <ProductsPage /> },
      { path: 'product-attributes', element: <ProductAttributesPage /> },
      { path: 'products/:id', element: <ProductDetailPage /> },
      { path: 'inventory', element: <InventoryPage /> },
      {
        path: 'inventory/movements',
        element: (
          <RequireRole roles={MANAGEMENT_ROLES}>
            <StockMovementsPage />
          </RequireRole>
        ),
      },
      { path: 'warehouses', element: <WarehousesPage /> },
      { path: 'stores', element: <StoresPage /> },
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
