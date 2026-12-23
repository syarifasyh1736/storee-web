import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Heart,
  ImageOff,
  MessageSquareText,
  PackageCheck,
  ShieldCheck,
  Star,
  Store,
  Truck,
} from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useWishlist } from '../hooks/useWishlist'
import { VariantPicker } from '../components/product/VariantPicker'
import { ProductTile } from '../components/product/ProductTile'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Skeleton, Spinner } from '../components/ui/States'
import { Field, Textarea } from '../components/ui/Field'
import { cn, formatDate, formatRupiah, productPriceRange, resolveImageUrl } from '../lib/utils'
import type { CursorPage, Product, ProductVariant, Review, ReviewSummary } from '../types'

function Gallery({ product }: { product: Product }) {
  const images = (product.images ?? []).map(resolveImageUrl).filter(Boolean)
  const [active, setActive] = useState(0)
  const current = images[active] ?? images[0]

  if (images.length === 0) {
    return (
      <div className="bg-dots flex aspect-square flex-col items-center justify-center gap-2 rounded-3xl border-[1.5px] border-ink bg-butter-soft text-ink/70">
        <ImageOff className="size-10" aria-hidden />
        <span className="font-mono text-[11px] uppercase tracking-[0.18em]">foto belum tersedia</span>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-3xl border-[1.5px] border-ink bg-cream shadow-hard-sm">
        <img src={current} alt={product.name} className="size-full object-cover" />
        {images.length > 1 ? (
          <span className="absolute right-3 bottom-3 rounded-full border-[1.5px] border-ink bg-cream px-2.5 py-1 font-mono text-[11px] font-medium">
            {active + 1} / {images.length}
          </span>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Lihat foto ${index + 1}`}
              className={cn(
                'size-18 shrink-0 overflow-hidden rounded-xl border-[1.5px] bg-cream transition',
                index === active ? 'border-ink shadow-hard-sm' : 'border-ink/20 opacity-70 hover:opacity-100',
              )}
            >
              <img src={image} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

function RatingStars({ value, size = 'size-4' }: { value: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rating ${value.toFixed(1)} dari 5`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(size, index + 1 <= Math.round(value) ? 'fill-butter text-ink' : 'text-ink/20')}
          aria-hidden
        />
      ))}
    </span>
  )
}

function ReviewsSection({ productId }: { productId: number }) {
  const { isAuthenticated, user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  const summaryQuery = useQuery({
    queryKey: ['review-summary', productId],
    queryFn: ({ signal }) => api.get<ReviewSummary>(`/products/${productId}/reviews/summary`, signal),
  })

  const reviewsQuery = useQuery({
    queryKey: ['reviews', productId],
    queryFn: ({ signal }) => api.get<CursorPage<Review>>(`/products/${productId}/reviews?limit=20`, signal),
  })

  const createMutation = useMutation({
    mutationFn: () => api.post<Review>(`/products/${productId}/reviews`, { rating, review_text: text.trim() }),
    onSuccess: () => {
      setText('')
      setRating(5)
      void queryClient.invalidateQueries({ queryKey: ['reviews', productId] })
      void queryClient.invalidateQueries({ queryKey: ['review-summary', productId] })
      toast({ title: 'Ulasan terkirim', description: 'Terima kasih sudah berbagi pengalaman.', tone: 'success' })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const summary = summaryQuery.data
  const reviews = reviewsQuery.data?.items ?? []

  return (
    <section id="ulasan" className="scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Ulasan pembeli</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Kata mereka yang sudah beli</h2>
        </div>
        {summary ? (
          <div className="flex items-center gap-3 rounded-2xl border-[1.5px] border-ink bg-cream px-4 py-2.5 shadow-hard-sm">
            <span className="font-display text-3xl leading-none font-extrabold">{(summary.average_rating || 0).toFixed(1)}</span>
            <div>
              <RatingStars value={summary.average_rating || 0} size="size-3.5" />
              <p className="mt-0.5 font-mono text-[11px] text-ink-soft">{summary.review_count} ulasan</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-3">
          {reviewsQuery.isLoading ? (
            <Spinner label="Memuat ulasan…" />
          ) : reviews.length === 0 ? (
            <EmptyState
              icon={<MessageSquareText className="size-6" aria-hidden />}
              title="Belum ada ulasan"
              description="Ulasan hanya bisa ditulis pembeli yang pesanannya sudah selesai. Jadi yang pertama, ya!"
            />
          ) : (
            reviews.map((review) => (
              <article key={review.id} className="rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cobalt-soft font-mono text-[11px] font-bold">
                      U{review.user_id}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Pembeli #{review.user_id}</p>
                      <p className="font-mono text-[11px] text-ink-soft">{formatDate(review.created_at)}</p>
                    </div>
                  </div>
                  <RatingStars value={review.rating} size="size-3.5" />
                </div>
                {review.review_text ? <p className="mt-3 text-sm leading-relaxed text-ink-soft">{review.review_text}</p> : null}
              </article>
            ))
          )}
        </div>

        <aside className="h-fit rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm">
          <h3 className="font-display text-lg font-bold tracking-tight">Tulis ulasan</h3>
          {!isAuthenticated ? (
            <>
              <p className="mt-1 text-sm text-ink-soft">Masuk dulu untuk menulis ulasan produk ini.</p>
              <ButtonLink to="/masuk" size="sm" variant="dark" className="mt-4">
                Masuk
              </ButtonLink>
            </>
          ) : (
            <form
              className="mt-3 space-y-3"
              onSubmit={(event) => {
                event.preventDefault()
                setError('')
                if (!text.trim()) {
                  setError('Tulis sedikit pengalamanmu tentang produk ini.')
                  return
                }
                createMutation.mutate()
              }}
            >
              <div>
                <p className="mb-1.5 text-[13px] font-semibold">Rating</p>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`${value} bintang`}
                      aria-pressed={rating === value}
                      className={cn(
                        'flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink transition',
                        value <= rating ? 'bg-butter' : 'bg-paper hover:bg-butter-soft',
                      )}
                    >
                      <Star className={cn('size-4', value <= rating && 'fill-ink')} aria-hidden />
                    </button>
                  ))}
                </div>
              </div>
              <Field label="Ulasan" error={error}>
                <Textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Bagaimana kualitas produknya?"
                  maxLength={2000}
                />
              </Field>
              <Button type="submit" className="w-full" loading={createMutation.isPending}>
                Kirim ulasan
              </Button>
              <p className="text-[11px] leading-snug text-ink-soft">
                Hanya pembeli dengan pesanan berstatus <span className="font-semibold">Selesai</span> yang bisa mengulas
                {user ? `, ${user.name.split(' ')[0]}` : ''}.
              </p>
            </form>
          )}
        </aside>
      </div>
    </section>
  )
}

function RelatedProducts({ product }: { product: Product }) {
  const query = useQuery({
    queryKey: ['related', product.category_id, product.id],
    queryFn: ({ signal }) =>
      api.get<CursorPage<Product>>(`/products?category_id=${product.category_id}&status=active&limit=5`, signal),
  })
  const items = (query.data?.items ?? []).filter((item) => item.id !== product.id).slice(0, 4)
  if (items.length === 0) return null

  return (
    <section className="space-y-5">
      <div>
        <p className="eyebrow">Mungkin kamu suka</p>
        <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight">Dari kategori yang sama</h2>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {items.map((item, index) => (
          <ProductTile key={item.id} product={item} index={index} compact />
        ))}
      </div>
    </section>
  )
}

export function ProductDetailPage() {
  const { id } = useParams()
  const productId = Number(id)
  const { isAuthenticated } = useAuth()
  const { wishlistedIds, toggle, isToggling } = useWishlist()

  const query = useQuery({
    queryKey: ['product', productId],
    queryFn: async ({ signal }) => {
      const product = await api.get<Product>(`/products/${productId}`, signal)
      // Detail produk tidak menyertakan opsi varian; endpoint varian terpisah yang menyediakannya.
      const variants = await api
        .get<{ items: ProductVariant[] }>(`/products/${productId}/variants`, signal)
        .catch(() => null)
      return variants?.items?.length ? { ...product, variants: variants.items } : product
    },
    enabled: Number.isFinite(productId) && productId > 0,
  })

  if (query.isLoading) {
    return (
      <div className="container-page grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-square rounded-3xl" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-12 w-4/5" />
          <Skeleton className="h-8 w-2/5" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      </div>
    )
  }

  if (query.isError || !query.data) {
    return (
      <div className="container-page py-16">
        <ErrorState
          title="Produk tidak ditemukan"
          description={errorMessage(query.error) || 'Mungkin sudah dihapus atau tautannya salah.'}
          onRetry={() => void query.refetch()}
        />
        <div className="mt-6 flex justify-center">
          <ButtonLink to="/" variant="outline">
            <ArrowLeft className="size-4" aria-hidden /> Kembali ke etalase
          </ButtonLink>
        </div>
      </div>
    )
  }

  const product = query.data
  const range = productPriceRange(product)
  const totalStock = (product.variants ?? []).reduce((sum, variant) => sum + variant.stock, 0)
  const isWishlisted = wishlistedIds.has(product.id)

  return (
    <div className="container-page space-y-14 py-8 lg:py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-ink-soft">
        <Link to="/" className="transition hover:text-ink">
          Etalase
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <Link to={`/?category=${product.category_id}`} className="transition hover:text-ink">
          Kategori #{product.category_id}
        </Link>
        <ChevronRight className="size-3.5" aria-hidden />
        <span className="truncate text-ink">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <Gallery product={product} />

        <div className="space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {product.status === 'draft' ? <Badge tone="warning">Draft · hanya kamu yang lihat</Badge> : <Badge tone="success">Aktif dijual</Badge>}
              {range.isFlash ? (
                <Badge tone="tangerine">
                  <Star className="size-3 fill-current" aria-hidden /> Ada harga flash sale
                </Badge>
              ) : null}
            </div>
            <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight text-balance sm:text-5xl">
              {product.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <RatingStars value={product.average_rating} />
                <span className="text-sm font-semibold">
                  {product.review_count > 0 ? product.average_rating.toFixed(1) : 'Belum ada rating'}
                </span>
                <span className="text-sm text-ink-soft">
                  ({product.review_count} ulasan)
                </span>
              </div>
              <span className="font-mono text-[11px] text-ink-soft">slug: {product.slug}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="font-display text-4xl font-extrabold tracking-tight">{formatRupiah(range.min)}</p>
            {range.max > range.min ? (
              <p className="font-mono text-xs text-ink-soft">– {formatRupiah(range.max)} tergantung varian</p>
            ) : null}
            {totalStock <= 0 ? <Badge tone="danger">Stok habis</Badge> : <Badge tone="neutral">Sisa {totalStock} unit</Badge>}
          </div>

          <VariantPicker product={product} />

          {product.description ? (
            <div className="rounded-2xl border-[1.5px] border-ink/15 bg-cream p-4">
              <p className="eyebrow mb-1.5">Deskripsi produk</p>
              <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink-soft">{product.description}</p>
            </div>
          ) : (
            <p className="text-sm text-ink-soft italic">Belum ada deskripsi untuk produk ini.</p>
          )}

          <div className="flex flex-wrap gap-2">
            {[
              { icon: ShieldCheck, text: 'Garansi uang kembali 7 hari' },
              { icon: Truck, text: 'Dikirim dari gudang terdekat' },
              { icon: PackageCheck, text: 'Packing aman anti benturan' },
            ].map((item) => (
              <span
                key={item.text}
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink/15 bg-cream px-3 py-1.5 text-xs font-medium text-ink-soft"
              >
                <item.icon className="size-3.5" aria-hidden /> {item.text}
              </span>
            ))}
          </div>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={() => toggle(product.id)}
              disabled={isToggling}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border-[1.5px] border-ink px-4 py-2.5 text-sm font-semibold transition',
                isWishlisted ? 'bg-tangerine text-cream' : 'bg-cream hover:bg-rose',
              )}
            >
              <Heart className={cn('size-4', isWishlisted && 'fill-current')} aria-hidden />
              {isWishlisted ? 'Tersimpan di wishlist' : 'Simpan ke wishlist'}
            </button>
          ) : null}
        </div>
      </div>

      <section className="grid gap-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 sm:grid-cols-3 sm:p-6">
        {[
          { icon: Store, title: 'Dijual langsung', text: 'Produk dikelola oleh penjual terverifikasi di Storee.' },
          { icon: Check, title: 'Harga final', text: 'Harga yang tampil sudah termasuk pajak. Ongkir dihitung saat checkout.' },
          { icon: Truck, title: 'Lacak pengiriman', text: 'Nomor resi muncul di halaman pesanan begitu paket dikirim.' },
        ].map((item) => (
          <div key={item.title} className="flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-butter-soft">
              <item.icon className="size-4.5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{item.title}</p>
              <p className="text-sm text-ink-soft">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      <RelatedProducts product={product} />
      <ReviewsSection productId={product.id} />
    </div>
  )
}
