import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { HomePage } from './pages/HomePage'
import { Spinner } from './components/ui/States'

// Halaman selain beranda dipecah per-route supaya bundle awal tetap ringan.
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })))
const PromoPage = lazy(() => import('./pages/PromoPage').then((m) => ({ default: m.PromoPage })))
const CartPage = lazy(() => import('./pages/CartPage').then((m) => ({ default: m.CartPage })))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage })))
const OrdersPage = lazy(() => import('./pages/OrderPages').then((m) => ({ default: m.OrdersPage })))
const OrderDetailPage = lazy(() => import('./pages/OrderPages').then((m) => ({ default: m.OrderDetailPage })))
const WishlistPage = lazy(() => import('./pages/WishlistPage').then((m) => ({ default: m.WishlistPage })))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })))
const AccountPage = lazy(() => import('./pages/AccountPage').then((m) => ({ default: m.AccountPage })))
const AddressesPage = lazy(() => import('./pages/AddressesPage').then((m) => ({ default: m.AddressesPage })))
const SellerPage = lazy(() => import('./pages/SellerPage').then((m) => ({ default: m.SellerPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('./pages/RegisterPage').then((m) => ({ default: m.RegisterPage })))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })))

function page(node: ReactNode) {
  return <Suspense fallback={<Spinner label="Memuat halaman…" className="min-h-[50vh]" />}>{node}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/produk/:id', element: page(<ProductDetailPage />) },
      { path: '/promo', element: page(<PromoPage />) },
      { path: '/cart', element: page(<CartPage />) },
      { path: '/checkout', element: page(<CheckoutPage />) },
      { path: '/orders', element: page(<OrdersPage />) },
      { path: '/pesanan/:id', element: page(<OrderDetailPage />) },
      { path: '/wishlist', element: page(<WishlistPage />) },
      { path: '/notifikasi', element: page(<NotificationsPage />) },
      { path: '/akun', element: page(<AccountPage />) },
      { path: '/akun/alamat', element: page(<AddressesPage />) },
      { path: '/seller', element: page(<SellerPage />) },
      { path: '/masuk', element: page(<LoginPage />) },
      { path: '/daftar', element: page(<RegisterPage />) },
      { path: '/verify-email', element: page(<VerifyEmailPage />) },
      { path: '*', element: page(<NotFoundPage />) },
    ],
  },
])
