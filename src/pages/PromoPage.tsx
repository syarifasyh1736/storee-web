import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Flame, Tag, TicketPercent, Zap } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useFlashSales, useVouchers } from '../hooks/useCatalog'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { Input } from '../components/ui/Field'
import { CountdownPill } from './OrderPages'
import { cn, formatCompactRupiah, formatDateTime, formatRupiah, variantPrice } from '../lib/utils'
import type { CartPreview, Product, ProductVariant, Voucher } from '../types'

function VoucherCopyButton({ code }: { code: string }) {
  const { toast } = useToast()
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={() => {
        void navigator.clipboard?.writeText(code).catch(() => undefined)
        toast({ title: `Kode ${code} disalin`, tone: 'success' })
      }}
    >
      Salin kode
    </Button>
  )
}

function VoucherChecker() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const [code, setCode] = useState('')
  const [result, setResult] = useState<CartPreview | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const check = async () => {
    setError('')
    setResult(null)
    if (!code.trim()) {
      setError('Masukkan kode voucher dulu.')
      return
    }
    setLoading(true)
    try {
      const preview = await api.post<CartPreview>('/cart/preview', { voucher_code: code.trim().toUpperCase() })
      setResult(preview)
      toast({ title: 'Voucher bisa dipakai', description: `Hemat ${formatRupiah(preview.discount_amount)}`, tone: 'success' })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
      <div className="flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-butter-soft">
          <TicketPercent className="size-4.5" aria-hidden />
        </span>
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight">Cek kode voucher</h2>
          <p className="text-xs text-ink-soft">Lihat apakah kode bisa dipakai di keranjangmu sekarang.</p>
        </div>
      </div>

      {!isAuthenticated ? (
        <div className="mt-4">
          <p className="text-sm text-ink-soft">Masuk dulu supaya voucher bisa dicek terhadap isi keranjangmu.</p>
          <ButtonLink to="/masuk" size="sm" variant="dark" className="mt-3">
            Masuk
          </ButtonLink>
        </div>
      ) : (
        <>
          <div className="mt-4 flex gap-2">
            <Input
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="mis. HEMAT20RB"
              className="font-mono uppercase"
              aria-label="Kode voucher"
            />
            <Button variant="outline" loading={loading} onClick={() => void check()}>
              Cek
            </Button>
          </div>
          {error ? <p className="mt-2 text-xs font-medium text-tangerine">{error}</p> : null}
          {result ? (
            <dl className="mt-3 grid gap-1 rounded-xl border-[1.5px] border-ink/15 bg-paper p-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal keranjang</dt>
                <dd className="font-semibold">{formatRupiah(result.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-cobalt">
                <dt>Diskon</dt>
                <dd className="font-semibold">−{formatRupiah(result.discount_amount)}</dd>
              </div>
              <div className="flex justify-between border-t-[1.5px] border-ink pt-1.5">
                <dt className="font-semibold">Total setelah voucher</dt>
                <dd className="font-display font-extrabold">{formatRupiah(result.total)}</dd>
              </div>
            </dl>
          ) : null}
        </>
      )}
    </div>
  )
}

function FlashSaleCard({ name, startsAt, endsAt }: { name: string; startsAt: string; endsAt: string }) {
  const starts = new Date(startsAt).getTime()
  const ends = new Date(endsAt).getTime()
  const [now] = useState(() => Date.now())
  const status = now < starts ? 'upcoming' : now > ends ? 'ended' : 'live'
  return (
    <div className="rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-lg leading-tight font-bold tracking-tight">{name}</p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
            {formatDateTime(startsAt)} → {formatDateTime(endsAt)}
          </p>
        </div>
        {status === 'live' ? (
          <Badge tone="tangerine">
            <Zap className="size-3" aria-hidden /> Berjalan
          </Badge>
        ) : status === 'upcoming' ? (
          <Badge tone="info">Segera</Badge>
        ) : (
          <Badge tone="neutral">Selesai</Badge>
        )}
      </div>
      {status === 'live' ? (
        <div className="mt-3">
          <CountdownPill target={endsAt} />
        </div>
      ) : null}
    </div>
  )
}

function FlashVariantList({ sale }: { sale: import('../types').FlashSale }) {
  const variants = sale.variants ?? []
  if (variants.length === 0) return null
  return (
    <ul className="mt-3 space-y-1.5 border-t-[1.5px] border-dashed border-ink/25 pt-3 text-sm">
      {variants.slice(0, 4).map((variant) => (
        <li key={variant.id} className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-ink-soft">Varian #{variant.variant_id}</span>
          <span className="font-semibold">{formatRupiah(variant.flash_price)}</span>
          <span className="font-mono text-[11px] text-ink-soft">
            sisa {Math.max(0, variant.flash_stock - variant.flash_used)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function VoucherList({ vouchers }: { vouchers: Voucher[] }) {
  const [now] = useState(() => Date.now())
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {vouchers.map((voucher) => {
        const exhausted = voucher.usage_limit > 0 && voucher.used_count >= voucher.usage_limit
        const expired = new Date(voucher.expires_at).getTime() <= now
        const value =
          voucher.discount_type === 'percent'
            ? `${voucher.discount_value}%`
            : formatCompactRupiah(voucher.discount_value)
        return (
          <article
            key={voucher.id}
            className={cn(
              'pointer-ticket relative overflow-hidden rounded-2xl border-[1.5px] border-ink p-5 shadow-hard-sm',
              exhausted || expired ? 'bg-paper opacity-70' : 'bg-cream',
            )}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft">kode voucher</p>
                <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight">{voucher.code}</p>
              </div>
              {exhausted ? (
                <Badge tone="danger">Habis</Badge>
              ) : expired ? (
                <Badge tone="neutral">Kedaluwarsa</Badge>
              ) : (
                <Badge tone="lime">Aktif</Badge>
              )}
            </div>

            <p className="mt-3 font-display text-3xl font-extrabold tracking-tight text-cobalt">
              {voucher.discount_type === 'percent' ? `Diskon ${value}` : `Potongan ${value}`}
            </p>

            <dl className="mt-3 space-y-1 border-t-[1.5px] border-dashed border-ink/25 pt-3 text-xs text-ink-soft">
              <div className="flex justify-between">
                <dt>Minimal belanja</dt>
                <dd className="font-semibold text-ink">{formatRupiah(voucher.min_spend)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Berlaku sampai</dt>
                <dd className="font-semibold text-ink">{formatDateTime(voucher.expires_at)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Kuota</dt>
                <dd className="font-semibold text-ink">
                  {voucher.usage_limit > 0 ? `${voucher.used_count}/${voucher.usage_limit} terpakai` : 'tanpa batas'}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <VoucherCopyButton code={voucher.code} />
            </div>
          </article>
        )
      })}
    </div>
  )
}

export function PromoPage() {
  const { isAuthenticated } = useAuth()
  const vouchersQuery = useVouchers()
  const flashQuery = useFlashSales()
  const [productId, setProductId] = useState('')
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [productError, setProductError] = useState('')
  const queryClient = useQueryClient()
  const { toast } = useToast()

  const productQuery = useQuery({
    queryKey: ['promo-product', productId],
    queryFn: ({ signal }) => api.get<Product>(`/products/${productId}`, signal),
    enabled: isAuthenticated && /^\d+$/.test(productId) && productId.length > 0,
    retry: false,
  })

  const flashMutation = useMutation({
    mutationFn: () => {
      if (!selectedVariant) throw new Error('Pilih varian dulu')
      const now = Date.now()
      return api.post('/flash-sales', {
        name: `Flash sale ${productQuery.data?.name ?? 'produk'} ${new Date(now).toLocaleDateString('id-ID')}`,
        starts_at: new Date(now - 60_000).toISOString(),
        ends_at: new Date(now + 60 * 60_000).toISOString(),
        variants: [
          {
            variant_id: selectedVariant.id,
            flash_price: Math.max(1, Math.floor(selectedVariant.price * 0.8)),
            flash_stock: Math.min(selectedVariant.stock, 5),
          },
        ],
      })
    },
    onSuccess: () => {
      setSelectedVariant(null)
      setProductId('')
      void queryClient.invalidateQueries({ queryKey: ['flash-sales'] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      toast({ title: 'Flash sale dibuat (1 jam ke depan)', description: 'Harga flash langsung tampil di halaman produk.', tone: 'success' })
    },
    onError: (err) => setProductError(errorMessage(err)),
  })

  return (
    <div className="container-page space-y-12 py-8 lg:py-10">
      <header>
        <p className="eyebrow">Promo & penawaran</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Hemat lebih banyak</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
          Kumpulan voucher aktif, flash sale yang sedang berjalan, dan alat bantu untuk mengecek kode sebelum checkout.
        </p>
      </header>

      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cobalt-soft">
            <Tag className="size-4.5" aria-hidden />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Voucher</h2>
            <p className="text-sm text-ink-soft">Salin kodenya, tempel di keranjang atau saat checkout.</p>
          </div>
        </div>

        {!isAuthenticated ? (
          <EmptyState
            icon={<TicketPercent className="size-6" aria-hidden />}
            title="Masuk untuk melihat voucher"
            description="Daftar voucher hanya bisa dilihat setelah masuk ke akun."
            action={
              <ButtonLink to="/masuk" variant="dark" size="sm">
                Masuk <ArrowRight className="size-3.5" aria-hidden />
              </ButtonLink>
            }
          />
        ) : vouchersQuery.isLoading ? (
          <Spinner label="Memuat voucher…" />
        ) : vouchersQuery.isError ? (
          <ErrorState description={errorMessage(vouchersQuery.error)} onRetry={() => void vouchersQuery.refetch()} />
        ) : (vouchersQuery.data?.items ?? []).length === 0 ? (
          <EmptyState
            icon={<TicketPercent className="size-6" aria-hidden />}
            title="Belum ada voucher aktif"
            description="Voucher yang dibuat penjual lewat halaman Kelola toko akan muncul di sini."
          />
        ) : (
          <VoucherList vouchers={vouchersQuery.data?.items ?? []} />
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-tangerine-soft">
              <Flame className="size-4.5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Flash sale</h2>
              <p className="text-sm text-ink-soft">Harga spesial dengan stok dan waktu terbatas.</p>
            </div>
          </div>

          {!isAuthenticated ? (
            <EmptyState
              icon={<Flame className="size-6" aria-hidden />}
              title="Masuk untuk melihat jadwal flash sale"
              action={
                <ButtonLink to="/masuk" variant="dark" size="sm">
                  Masuk
                </ButtonLink>
              }
            />
          ) : flashQuery.isLoading ? (
            <Spinner label="Memuat flash sale…" />
          ) : flashQuery.isError ? (
            <ErrorState description={errorMessage(flashQuery.error)} onRetry={() => void flashQuery.refetch()} />
          ) : (flashQuery.data?.items ?? []).length === 0 ? (
            <EmptyState
              icon={<Flame className="size-6" aria-hidden />}
              title="Belum ada flash sale"
              description="Buat flash sale cepat lewat panel di samping, atau tunggu penjual membuatnya."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {(flashQuery.data?.items ?? []).map((sale) => (
                <div key={sale.id}>
                  <FlashSaleCard name={sale.name} startsAt={sale.starts_at} endsAt={sale.ends_at} />
                  <div className="rounded-b-2xl">
                    <FlashVariantList sale={sale} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <VoucherChecker />

          {isAuthenticated ? (
            <div className="rounded-3xl border-[1.5px] border-ink bg-butter-soft p-5 shadow-hard-sm">
              <h3 className="font-display text-lg font-extrabold tracking-tight">Buat flash sale cepat</h3>
              <p className="mt-1 text-xs leading-snug text-ink-soft">
                Pilih produk, pilih varian, lalu buat promo diskon 20% selama 1 jam. Cocok untuk mencoba alur flash sale.
              </p>
              <label htmlFor="promo-product-id" className="mt-3 mb-1.5 block text-[13px] font-semibold">
                ID produk
              </label>
              <Input
                id="promo-product-id"
                value={productId}
                onChange={(event) => {
                  setProductId(event.target.value.replace(/\D/g, ''))
                  setSelectedVariant(null)
                  setProductError('')
                }}
                inputMode="numeric"
                placeholder="mis. 1"
              />

              {productQuery.isFetching ? <p className="mt-2 text-xs text-ink-soft">Mencari produk…</p> : null}
              {productQuery.isError ? <p className="mt-2 text-xs font-medium text-tangerine">Produk dengan ID itu tidak ditemukan.</p> : null}

              {productQuery.data ? (
                <div className="mt-3 space-y-1.5">
                  <p className="text-sm font-semibold">{productQuery.data.name}</p>
                  {(productQuery.data.variants ?? []).map((variant) => {
                    const price = variantPrice(variant)
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-xl border-[1.5px] px-3 py-2 text-left text-sm transition',
                          selectedVariant?.id === variant.id
                            ? 'border-ink bg-cream shadow-hard-sm'
                            : 'border-ink/20 bg-cream/60 hover:border-ink',
                        )}
                      >
                        <span className="font-mono text-[11px]">{variant.sku}</span>
                        <span className="font-semibold">{formatRupiah(price.current)}</span>
                        <span className="font-mono text-[11px] text-ink-soft">stok {variant.stock}</span>
                      </button>
                    )
                  })}
                </div>
              ) : null}

              {productError ? <p className="mt-2 text-xs font-medium text-tangerine">{productError}</p> : null}

              <Button
                className="mt-3 w-full"
                variant="dark"
                disabled={!selectedVariant || (selectedVariant?.stock ?? 0) <= 0}
                loading={flashMutation.isPending}
                onClick={() => flashMutation.mutate()}
              >
                <Zap className="size-4" aria-hidden /> Buat flash sale 20%
              </Button>
              {selectedVariant ? (
                <p className="mt-2 text-xs text-ink-soft">
                  Harga flash: <span className="font-semibold text-ink">{formatRupiah(Math.max(1, Math.floor(selectedVariant.price * 0.8)))}</span>{' '}
                  (dari {formatRupiah(selectedVariant.price)})
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  )
}
