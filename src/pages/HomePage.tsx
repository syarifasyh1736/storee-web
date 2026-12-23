import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BadgePercent,
  Flame,
  Heart,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  TicketPercent,
  Truck,
  X,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { flattenCategories, useProductSearch } from '../hooks/useCatalog'
import { useWishlist } from '../hooks/useWishlist'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState } from '../components/ui/States'
import { ProductTile, ProductTileSkeleton } from '../components/product/ProductTile'
import { cn, formatCompactRupiah, formatDateTime, formatRupiah } from '../lib/utils'
import type { Category, CursorPage, FlashSale, Voucher } from '../types'

const tickerItems = [
  'Pilih produk & varian',
  'Masuk keranjang',
  'Pakai voucher (opsional)',
  'Checkout & pilih alamat',
  'Bayar simulasi mock_card',
  'Lacak sampai diterima',
]

function Ticker() {
  return (
    <div className="overflow-hidden border-y-[1.5px] border-ink bg-lime py-2.5" aria-hidden>
      <div className="flex w-max animate-ticker items-center gap-8 font-mono text-[12px] font-medium tracking-wide uppercase">
        {[...tickerItems, ...tickerItems, ...tickerItems, ...tickerItems].map((item, index) => (
          <span key={`${item}-${index}`} className="flex items-center gap-8 whitespace-nowrap">
            {item}
            <Star className="size-3.5 fill-ink" />
          </span>
        ))}
      </div>
    </div>
  )
}

function Hero({ isAuthenticated, onBrowse }: { isAuthenticated: boolean; onBrowse: () => void }) {
  return (
    <section className="relative overflow-hidden border-b-[1.5px] border-ink bg-paper">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="container-page relative grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
        <div className="animate-rise">
          <Badge tone="lime" className="mb-5">
            <Sparkles className="size-3" aria-hidden /> Etalase baru · musim belanja
          </Badge>
          <h1 className="font-display text-[42px] leading-[0.98] font-extrabold tracking-tight text-balance sm:text-6xl xl:text-[68px]">
            Barang bagus, <br />
            <span className="marker-lime">harga jujur.</span>
          </h1>
          <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-ink-soft sm:text-base">
            Satu tempat untuk semua yang kamu cari — dari produk harian sampai incaran langka. Pilih varian, pakai voucher,
            bayar, lalu pantau paketnya sampai depan pintu.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button size="lg" variant="dark" onClick={onBrowse}>
              <ShoppingBag className="size-4.5" aria-hidden /> Mulai belanja
            </Button>
            {isAuthenticated ? (
              <ButtonLink to="/orders" size="lg" variant="outline">
                Pesanan saya <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            ) : (
              <ButtonLink to="/daftar" size="lg" variant="outline">
                Buat akun gratis <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
            )}
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            {[
              { value: '4 langkah', label: 'dari pilih sampai bayar' },
              { value: '30 menit', label: 'batas bayar pesanan' },
              { value: '5 tahap', label: 'terlihat progresnya' },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-2xl font-extrabold tracking-tight">{stat.value}</dt>
                <dd className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto hidden w-full max-w-sm lg:block" aria-hidden>
          {/* Padding atas/bawah ekstra memberi ruang untuk stiker yang menempel di tepi kartu. */}
          <div className="rotate-2 rounded-3xl border-[1.5px] border-ink bg-cream px-5 pt-11 pb-12 shadow-hard-lg">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">keranjang kamu</span>
              <Badge tone="warning">3 item</Badge>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { name: 'Kopi Susu Gula Aren', variant: '250 ml', price: 28000, tone: 'bg-butter-soft' },
                { name: 'Tote Bag Kanvas', variant: 'Natural', price: 89000, tone: 'bg-cobalt-soft' },
                { name: 'Lilin Aromaterapi', variant: 'Lavender', price: 65000, tone: 'bg-rose' },
              ].map((item) => (
                <div key={item.name} className="flex items-center gap-3 rounded-2xl border-[1.5px] border-ink/15 bg-paper p-2.5">
                  <span className={cn('size-12 shrink-0 rounded-xl border-[1.5px] border-ink', item.tone)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.name}</p>
                    <p className="font-mono text-[11px] text-ink-soft">{item.variant}</p>
                  </div>
                  <p className="font-mono text-xs font-semibold">{formatCompactRupiah(item.price)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t-[1.5px] border-dashed border-ink/30 pt-4">
              <span className="text-sm font-semibold">Total</span>
              <span className="font-display text-2xl font-extrabold">{formatRupiah(182000)}</span>
            </div>
          </div>

          <div className="absolute -top-8 left-2 z-10 -rotate-6 animate-float rounded-2xl border-[1.5px] border-ink bg-butter px-4 py-3 shadow-hard">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em]">voucher</p>
            <p className="font-display text-lg font-extrabold">HEMAT20RB</p>
          </div>
          <div className="absolute -right-3 -bottom-7 z-10 rotate-6 animate-float rounded-2xl border-[1.5px] border-ink bg-tangerine px-4 py-3 text-cream shadow-hard [animation-delay:1.5s]">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-cream/80">flash sale</p>
            <p className="font-display text-lg font-extrabold">s.d. 40%</p>
          </div>
        </div>
      </div>
    </section>
  )
}

function FlashSaleStrip({ sales }: { sales: FlashSale[] }) {
  const { toast } = useToast()
  const [now] = useState(() => Date.now())
  const active = sales.filter((sale) => new Date(sale.ends_at).getTime() > now)
  if (active.length === 0) return null

  return (
    <section className="border-b-[1.5px] border-ink bg-ink py-5 text-cream">
      <div className="container-page flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-cream bg-tangerine">
            <Flame className="size-4.5" aria-hidden />
          </span>
          <div>
            <p className="font-display text-lg leading-none font-extrabold tracking-tight">Flash sale berjalan</p>
            <p className="font-mono text-[11px] text-cream/60">{active.length} promo aktif</p>
          </div>
        </div>
        <div className="no-scrollbar flex flex-1 gap-2.5 overflow-x-auto sm:justify-end">
          {active.slice(0, 4).map((sale) => (
            <button
              key={sale.id}
              type="button"
              onClick={() => toast({ title: sale.name, description: `Berakhir ${formatDateTime(sale.ends_at)}`, tone: 'info' })}
              className="shrink-0 rounded-xl border-[1.5px] border-cream/25 bg-cream/10 px-3.5 py-2 text-left transition hover:border-lime hover:bg-cream/15"
            >
              <p className="text-sm font-semibold">{sale.name}</p>
              <p className="font-mono text-[11px] text-cream/60">
                {(sale.variants?.length ?? 0)} varian · s/d {formatDateTime(sale.ends_at)}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

function HowItWorks({ onBrowse }: { onBrowse: () => void }) {
  const steps = [
    { n: '1', title: 'Pilih produk & varian', text: 'Buka detail produk, pilih varian, atur jumlah, lalu masukkan keranjang.' },
    { n: '2', title: 'Cek keranjang', text: 'Ubah jumlah, pakai kode voucher (opsional), lalu lanjut ke checkout.' },
    { n: '3', title: 'Checkout & alamat', text: 'Pilih alamat pengiriman, cek total, lalu buat pesanan.' },
    { n: '4', title: 'Bayar & lacak', text: 'Selesaikan pembayaran simulasi, lalu pantau status sampai pesanan diterima.' },
  ]
  return (
    <section id="cara-belanja" className="scroll-mt-24 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Cara belanja</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Empat langkah, beres.</h2>
        </div>
        <Button variant="outline" size="sm" onClick={onBrowse}>
          Mulai dari langkah 1 <ArrowRight className="size-3.5" aria-hidden />
        </Button>
      </div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((step) => (
          <li key={step.n} className="rounded-2xl border-[1.5px] border-ink/15 bg-paper p-4">
            <span className="flex size-8 items-center justify-center rounded-xl border-[1.5px] border-ink bg-lime font-mono text-sm font-bold">
              {step.n}
            </span>
            <p className="mt-2.5 font-display text-base leading-tight font-bold tracking-tight">{step.title}</p>
            <p className="mt-1 text-[13px] leading-snug text-ink-soft">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function PromoVoucherCard() {
  return (
    <section className="grid gap-4 md:grid-cols-2">
      <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-ink bg-cobalt-soft p-6 shadow-hard-sm">
        <div className="bg-stripe pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative">
          <Badge tone="info">
            <TicketPercent className="size-3" aria-hidden /> Voucher
          </Badge>
          <h2 className="mt-3 font-display text-3xl leading-none font-extrabold tracking-tight">
            Potongan langsung <br /> di pembayaran.
          </h2>
          <p className="mt-2 max-w-xs text-sm text-ink-soft">
            Voucher opsional: masukkan kodenya di keranjang (langkah 2) sebelum checkout. Lihat daftar lengkap di halaman
            Promo.
          </p>
          <ButtonLink to="/promo" size="sm" variant="dark" className="mt-4">
            Lihat promo <ArrowRight className="size-3.5" aria-hidden />
          </ButtonLink>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-3xl border-[1.5px] border-ink bg-butter-soft p-6 shadow-hard-sm">
        <div className="bg-stripe pointer-events-none absolute inset-0 opacity-40" aria-hidden />
        <div className="relative">
          <Badge tone="warning">
            <BadgePercent className="size-3" aria-hidden /> Flash sale
          </Badge>
          <h2 className="mt-3 font-display text-3xl leading-none font-extrabold tracking-tight">
            Harga spesial, <br /> waktu terbatas.
          </h2>
          <p className="mt-2 max-w-xs text-sm text-ink-soft">
            Varian dengan harga flash sale otomatis dihitung saat masuk keranjang — stoknya cepat habis.
          </p>
          <ButtonLink to="/promo" size="sm" variant="dark" className="mt-4">
            Cek jadwal promo <ArrowRight className="size-3.5" aria-hidden />
          </ButtonLink>
        </div>
      </div>
    </section>
  )
}

function CategoryChips({
  tree,
  activeId,
  onSelect,
}: {
  tree: Category[]
  activeId: number | null
  onSelect: (id: number | null) => void
}) {
  if (tree.length === 0) return null
  return (
    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          'shrink-0 rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold transition',
          activeId === null ? 'border-ink bg-ink text-cream' : 'border-ink/20 bg-cream hover:border-ink',
        )}
      >
        Semua
      </button>
      {tree.map((category) => (
        <button
          key={category.id}
          type="button"
          onClick={() => onSelect(category.id)}
          className={cn(
            'shrink-0 rounded-full border-[1.5px] px-4 py-2 text-sm font-semibold transition',
            activeId === category.id ? 'border-ink bg-ink text-cream' : 'border-ink/20 bg-cream hover:border-ink',
          )}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}

function ProductGrid({
  search,
  categoryId,
  onReset,
}: {
  search: string
  categoryId: number | null
  onReset: () => void
}) {
  const { isAuthenticated } = useAuth()
  const { wishlistedIds, toggle } = useWishlist()
  const [limit, setLimit] = useState(12)
  const query = useProductSearch({ q: search, categoryId, limit, offset: 0 })
  const products = query.data?.items ?? []
  const total = query.data?.total ?? 0

  if (query.isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <ProductTileSkeleton key={index} />
        ))}
      </div>
    )
  }

  if (query.isError) {
    return <ErrorState description={errorMessage(query.error)} onRetry={() => void query.refetch()} />
  }

  if (products.length === 0) {
    return (
      <EmptyState
        icon={<Search className="size-6" aria-hidden />}
        title={search ? `Tidak ada hasil untuk “${search}”` : 'Belum ada produk di etalase'}
        description={
          search || categoryId
            ? 'Coba kata kunci lain, hapus filter kategori, atau lihat semua produk.'
            : 'Produk yang ditambahkan lewat dashboard penjual akan muncul di sini. Coba lagi nanti atau minta pemilik toko menambah produk.'
        }
        action={
          search || categoryId ? (
            <Button variant="outline" size="sm" onClick={onReset}>
              <X className="size-3.5" aria-hidden /> Hapus filter
            </Button>
          ) : null
        }
      />
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <div key={product.id} className="relative">
            <ProductTile product={product} index={index} />
            {isAuthenticated ? (
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault()
                  toggle(product.id)
                }}
                aria-label={wishlistedIds.has(product.id) ? `Hapus ${product.name} dari wishlist` : `Simpan ${product.name} ke wishlist`}
                aria-pressed={wishlistedIds.has(product.id)}
                className={cn(
                  'absolute top-2.5 right-2.5 z-10 flex size-8 items-center justify-center rounded-full border-[1.5px] border-ink shadow-hard-sm transition hover:-translate-y-0.5',
                  wishlistedIds.has(product.id) ? 'bg-tangerine text-cream' : 'bg-cream text-ink',
                )}
              >
                <Heart className={cn('size-4', wishlistedIds.has(product.id) && 'fill-current')} aria-hidden />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {products.length < total ? (
        <div className="flex justify-center">
          <Button variant="outline" onClick={() => setLimit((current) => Math.min(48, current + 12))} loading={query.isFetching}>
            Muat lebih banyak ({products.length}/{total})
          </Button>
        </div>
      ) : null}
    </div>
  )
}

function PromoVouchers() {
  const { isAuthenticated } = useAuth()
  const { data: vouchers, isLoading, isError } = useVouchersSafe(isAuthenticated)
  if (!isAuthenticated) return null
  if (isLoading) return null
  if (isError) return null
  const items = vouchers?.items ?? []
  if (items.length === 0) return null

  return (
    <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Voucher tersedia</p>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">Klaim potonganmu</h2>
        </div>
        <ButtonLink to="/promo" variant="ghost" size="sm">
          Semua <ArrowRight className="size-3.5" aria-hidden />
        </ButtonLink>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, 3).map((voucher) => (
          <VoucherCard key={voucher.id} voucher={voucher} />
        ))}
      </div>
    </section>
  )
}

function VoucherCard({ voucher }: { voucher: Voucher }) {
  const { toast } = useToast()
  const value =
    voucher.discount_type === 'percent'
      ? `${voucher.discount_value}%`
      : formatCompactRupiah(voucher.discount_value)
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(voucher.code).catch(() => undefined)
        toast({ title: `Kode ${voucher.code} disalin`, description: 'Tempel di keranjang (langkah 2) untuk memakainya.', tone: 'success' })
      }}
      className="group relative overflow-hidden rounded-2xl border-[1.5px] border-ink bg-paper p-4 text-left transition hover:-translate-y-0.5 hover:bg-butter-soft"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft">kode</p>
      <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight">{voucher.code}</p>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <p className="font-display text-lg font-extrabold text-cobalt">{value}</p>
          <p className="text-[11px] text-ink-soft">
            min. {formatCompactRupiah(voucher.min_spend)} · s/d {formatDateTime(voucher.expires_at)}
          </p>
        </div>
        <span className="rounded-lg border-[1.5px] border-ink bg-cream px-2 py-1 font-mono text-[10px] font-semibold uppercase">
          salin
        </span>
      </div>
    </button>
  )
}

// Hindari import melingkar: pakai hook langsung di sini.
function useVouchersSafe(enabled: boolean) {
  return useQuery({
    queryKey: ['vouchers'],
    queryFn: ({ signal }) => api.get<CursorPage<Voucher>>('/vouchers?limit=100', signal),
    enabled,
  })
}

export function HomePage() {
  const { isAuthenticated } = useAuth()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const categoryParam = params.get('category')
  const categoryId = categoryParam ? Number(categoryParam) || null : null

  const categoriesQuery = useCategoriesSafe(isAuthenticated)
  const categoryTree = useMemo(
    () => (Array.isArray(categoriesQuery.data) ? categoriesQuery.data : []),
    [categoriesQuery.data],
  )
  const flatCategories = useMemo(() => flattenCategories(categoryTree), [categoryTree])

  const flashSalesQuery = useQuery({
    queryKey: ['flash-sales'],
    queryFn: ({ signal }) => api.get<CursorPage<FlashSale>>('/flash-sales?limit=20', signal),
    enabled: isAuthenticated,
  })

  const setFilter = (nextQ: string, nextCategory: number | null) => {
    const next = new URLSearchParams()
    if (nextQ.trim()) next.set('q', nextQ.trim())
    if (nextCategory) next.set('category', String(nextCategory))
    setParams(next, { replace: true })
  }

  const scrollToCatalog = () => document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
      <Hero isAuthenticated={isAuthenticated} onBrowse={scrollToCatalog} />
      <Ticker />

      {isAuthenticated && flashSalesQuery.data?.items?.length ? <FlashSaleStrip sales={flashSalesQuery.data.items} /> : null}

      <div className="container-page space-y-14 py-12">
        <HowItWorks onBrowse={scrollToCatalog} />

        <section id="katalog" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow">Katalog</p>
              <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight">Semua produk</h2>
              <p className="mt-1 text-sm text-ink-soft">
                {q ? (
                  <>
                    Hasil untuk <span className="font-semibold text-ink">“{q}”</span>
                    {categoryId ? ` di ${flatCategories.find((c) => c.id === categoryId)?.name ?? 'kategori'}` : ''} ·{' '}
                  </>
                ) : (
                  'Pilih kategori atau cari langsung dari kotak pencarian.'
                )}
              </p>
            </div>

            <form
              key={q}
              onSubmit={(event) => {
                event.preventDefault()
                const value = String(new FormData(event.currentTarget).get('katalog-q') ?? '')
                setFilter(value, categoryId)
              }}
              className="relative w-full md:max-w-sm"
              role="search"
            >
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
              <input
                name="katalog-q"
                defaultValue={q}
                placeholder="Cari di katalog…"
                aria-label="Cari di katalog"
                className="input-base pr-20 pl-10"
              />
              <button
                type="submit"
                className="absolute top-1/2 right-1.5 h-8 -translate-y-1/2 rounded-xl border-[1.5px] border-ink bg-ink px-3 text-xs font-semibold text-cream"
              >
                Cari
              </button>
            </form>
          </div>

          <CategoryChips tree={categoryTree} activeId={categoryId} onSelect={(id) => setFilter(q, id)} />

          <ProductGrid search={q} categoryId={categoryId} onReset={() => setFilter('', null)} />
        </section>

        <PromoVoucherCard />

        {isAuthenticated ? <PromoVouchers /> : null}

        <section className="grid gap-4 rounded-3xl border-[1.5px] border-ink bg-ink p-6 text-cream sm:grid-cols-3 sm:p-8">
          {[
            { icon: Truck, title: 'Kirim cepat', text: 'Pesanan diproses di hari yang sama untuk order sebelum jam 3 sore.' },
            { icon: TicketPercent, title: 'Voucher & flash sale', text: 'Harga spesial otomatis di keranjang, tanpa kode rahasia.' },
            { icon: Sparkles, title: 'Bayar tanpa ribet', text: 'Mode pembayaran simulasi untuk mencoba alur penuh tanpa uang sungguhan.' },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-cream/30 bg-cream/10 text-lime">
                <item.icon className="size-5" aria-hidden />
              </span>
              <div>
                <p className="font-display text-lg font-bold tracking-tight">{item.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-cream/70">{item.text}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}

// Kategori hanya untuk user yang login (endpoint auth).
function useCategoriesSafe(enabled: boolean) {
  return useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => api.get<Category[]>('/categories', signal),
    enabled,
    staleTime: 5 * 60_000,
  })
}
