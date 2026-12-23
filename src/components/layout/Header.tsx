import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  Bell,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  UserRound,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useCart, useUnreadNotifications } from '../../hooks/useCatalog'
import { cn } from '../../lib/utils'
import { UserAvatar } from '../ui/Avatar'

const navItems = [
  { to: '/', label: 'Etalase', icon: Store, end: true },
  { to: '/promo', label: 'Promo', icon: Tag },
  { to: '/orders', label: 'Pesanan', icon: ReceiptText, auth: true },
]

const accountItems = [
  { to: '/orders', label: 'Pesanan', icon: ReceiptText },
  { to: '/akun', label: 'Akun', icon: UserRound },
  { to: '/akun/alamat', label: 'Alamat', icon: ClipboardList },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/notifikasi', label: 'Notifikasi', icon: Bell },
  { to: '/seller', label: 'Kelola toko', icon: LayoutDashboard, seller: true },
]

export function Header() {
  const { user, isAuthenticated, logout } = useAuth()
  const { data: cart } = useCart()
  const { data: unread } = useUnreadNotifications()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const cartCount = (cart?.items ?? []).reduce((sum, item) => sum + item.quantity, 0)
  const unreadCount = unread?.unread_count ?? 0

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    const q = query.trim()
    setMobileOpen(false)
    navigate(q ? `/?q=${encodeURIComponent(q)}#katalog` : '/#katalog')
  }

  return (
    <>
      <div className="bg-ink text-cream">
        <div className="container-page flex h-9 items-center justify-between gap-4 overflow-hidden font-mono text-[11px] tracking-wide">
          <p className="flex items-center gap-2 whitespace-nowrap">
            <Sparkles className="size-3.5 text-lime" aria-hidden />
            <span>
              Alur belanja: pilih produk <span className="text-cream/50">→</span> keranjang{' '}
              <span className="text-cream/50">→</span> checkout <span className="text-cream/50">→</span> bayar
            </span>
          </p>
          <p className="hidden items-center gap-1.5 whitespace-nowrap text-cream/70 md:flex">
            Voucher opsional di keranjang · Pembayaran simulasi <span className="text-butter">mock_card</span>
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b-[1.5px] border-ink bg-paper/95 backdrop-blur">
        <div className="container-page flex h-[68px] items-center gap-3 sm:gap-5">
          <Link to="/" className="group flex shrink-0 items-center gap-2.5" aria-label="Storee — beranda">
            <span className="flex size-10 -rotate-3 items-center justify-center rounded-xl border-[1.5px] border-ink bg-lime shadow-hard-sm transition group-hover:rotate-0">
              <ShoppingBag className="size-5" aria-hidden />
            </span>
            <span className="font-display text-[26px] leading-none font-extrabold tracking-tight">storee</span>
          </Link>

          <form onSubmit={submitSearch} className="relative hidden flex-1 md:block" role="search">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari produk, kategori, atau toko…"
              aria-label="Cari produk"
              className="h-11 w-full rounded-2xl border-[1.5px] border-ink bg-cream pr-24 pl-11 text-sm placeholder:text-ink-mute focus:outline-none focus:ring-2 focus:ring-cobalt/25"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1.5 h-8 -translate-y-1/2 rounded-xl border-[1.5px] border-ink bg-ink px-3.5 text-xs font-semibold text-cream transition hover:bg-cobalt"
            >
              Cari
            </button>
          </form>

          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-ink/5',
                    isActive ? 'bg-ink text-cream hover:bg-ink' : 'text-ink',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 lg:ml-0">
            {isAuthenticated ? (
              <Link
                to="/notifikasi"
                className="relative hidden size-10 items-center justify-center rounded-xl border-[1.5px] border-transparent transition hover:border-ink hover:bg-cream sm:flex"
                aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ''}`}
              >
                <Bell className="size-5" aria-hidden />
                {unreadCount > 0 ? (
                  <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-[1.5px] border-ink bg-tangerine px-1 font-mono text-[10px] font-bold text-cream">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                ) : null}
              </Link>
            ) : null}

            <Link
              to="/cart"
              className="relative flex size-10 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream shadow-hard-sm transition hover:-translate-y-0.5 hover:bg-butter-soft"
              aria-label={`Keranjang${cartCount ? `, ${cartCount} item` : ''}`}
            >
              <ShoppingBag className="size-5" aria-hidden />
              {cartCount > 0 ? (
                <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full border-[1.5px] border-ink bg-lime px-1 font-mono text-[10px] font-bold text-ink">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              ) : null}
            </Link>

            {isAuthenticated && user ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  to="/akun"
                  className="flex items-center gap-2 rounded-xl border-[1.5px] border-ink bg-cream py-1.5 pr-3 pl-1.5 transition hover:bg-butter-soft"
                >
                  <UserAvatar
                    name={user.name}
                    username={user.username}
                    url={user.avatar_url}
                    className="size-7 rounded-lg"
                    fallbackClassName="bg-cobalt-soft text-[11px]"
                  />
                  <span className="max-w-24 truncate text-[13px] font-semibold">{user.name || user.username}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                  className="flex size-10 items-center justify-center rounded-xl border-[1.5px] border-transparent text-ink-soft transition hover:border-ink hover:bg-cream hover:text-ink"
                  aria-label="Keluar"
                  title="Keluar"
                >
                  <LogOut className="size-[18px]" aria-hidden />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  to="/masuk"
                  className="rounded-xl px-3 py-2 text-sm font-semibold transition hover:bg-ink/5"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  className="inline-flex h-10 items-center rounded-xl border-[1.5px] border-ink bg-cobalt px-4 text-sm font-semibold text-cream shadow-hard-sm transition hover:-translate-y-0.5 hover:bg-cobalt-dark"
                >
                  Daftar
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-10 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream shadow-hard-sm lg:hidden"
              aria-label="Buka menu"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-[86%] max-w-sm animate-rise flex-col overflow-y-auto border-l-[1.5px] border-ink bg-paper p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="font-display text-2xl font-extrabold tracking-tight">menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex size-10 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream"
                aria-label="Tutup menu"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            <form onSubmit={submitSearch} className="relative mb-5" role="search">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari produk…"
                aria-label="Cari produk"
                className="input-base pl-10"
              />
            </form>

            {isAuthenticated && user ? (
              <div className="mb-5 flex items-center gap-3 rounded-2xl border-[1.5px] border-ink bg-cream p-3 shadow-hard-sm">
                <UserAvatar
                  name={user.name}
                  username={user.username}
                  url={user.avatar_url}
                  className="size-11 shrink-0 rounded-xl"
                  fallbackClassName="bg-cobalt-soft text-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{user.name || user.username}</p>
                  <p className="truncate text-xs text-ink-soft">@{user.username}</p>
                </div>
              </div>
            ) : null}

            <p className="eyebrow mb-2">Belanja</p>
            <nav className="mb-5 grid gap-1.5">
              {navItems
                .filter((item) => !item.auth || isAuthenticated)
                .map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-3 text-sm font-semibold transition',
                        isActive ? 'border-ink bg-ink text-cream' : 'border-transparent hover:border-ink hover:bg-cream',
                      )
                    }
                  >
                    <item.icon className="size-[18px]" aria-hidden />
                    {item.label}
                  </NavLink>
                ))}
            </nav>

            {isAuthenticated ? (
              <>
                <p className="eyebrow mb-2">Akun saya</p>
                <nav className="mb-5 grid gap-1.5">
                  {accountItems.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/akun'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-3 rounded-xl border-[1.5px] px-3.5 py-3 text-sm font-semibold transition',
                          isActive ? 'border-ink bg-butter-soft' : 'border-transparent hover:border-ink hover:bg-cream',
                        )
                      }
                    >
                      <item.icon className="size-[18px]" aria-hidden />
                      {item.label}
                      {item.seller ? (
                        <span className="ml-auto rounded-full border-[1.5px] border-ink/20 px-2 py-0.5 font-mono text-[10px] uppercase">
                          penjual
                        </span>
                      ) : null}
                    </NavLink>
                  ))}
                </nav>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setMobileOpen(false)
                    navigate('/')
                  }}
                  className="mt-auto flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-ink bg-cream px-4 py-3 text-sm font-semibold shadow-hard-sm"
                >
                  <LogOut className="size-4" aria-hidden /> Keluar
                </button>
              </>
            ) : (
              <div className="mt-auto grid grid-cols-2 gap-2.5">
                <Link
                  to="/masuk"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream text-sm font-semibold shadow-hard-sm"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-12 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cobalt text-sm font-semibold text-cream shadow-hard-sm"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}
