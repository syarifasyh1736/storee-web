import { Link } from 'react-router-dom'
import { Heart, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useWishlist } from '../hooks/useWishlist'
import { ButtonLink } from '../components/ui/Button'
import { EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { ProductTile } from '../components/product/ProductTile'

export function WishlistPage() {
  const { isAuthenticated } = useAuth()
  const { items, isLoading, toggle, isToggling } = useWishlist()

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<Heart className="size-6" aria-hidden />}
          title="Masuk untuk melihat wishlist"
          description="Simpan produk incaranmu supaya tidak lupa saat siap belanja."
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-8">
        <p className="eyebrow">Akun saya</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Wishlist</h1>
        <p className="mt-1 text-sm text-ink-soft">Produk yang kamu simpan untuk dibeli nanti.</p>
      </div>

      {isLoading ? (
        <Spinner label="Memuat wishlist…" />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="size-6" aria-hidden />}
          title="Wishlist masih kosong"
          description="Tekan ikon hati di kartu produk untuk menyimpannya ke sini."
          action={
            <ButtonLink to="/" variant="dark" size="sm">
              Jelajahi etalase
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <div key={item.id} className="relative">
              {item.product ? (
                <ProductTile product={item.product} index={index} />
              ) : (
                <ErrorState title="Produk tidak tersedia" description={`Produk #${item.product_id} sudah tidak dijual.`} />
              )}
              <button
                type="button"
                onClick={() => toggle(item.product_id)}
                disabled={isToggling}
                aria-label={`Hapus produk #${item.product_id} dari wishlist`}
                className="absolute top-2.5 right-2.5 z-10 flex size-8 items-center justify-center rounded-full border-[1.5px] border-ink bg-tangerine text-cream shadow-hard-sm transition hover:-translate-y-0.5"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
              {item.product ? (
                <Link to={`/produk/${item.product_id}`} className="sr-only">
                  Buka {item.product.name}
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
