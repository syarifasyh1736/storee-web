import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, Minus, Plus, ShoppingBag, TicketPercent, Trash2, Truck } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useCart } from '../hooks/useCatalog'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { ShoppingSteps } from '../components/ui/Steps'
import { Input } from '../components/ui/Field'
import { cn, formatRupiah, resolveImageUrl } from '../lib/utils'
import type { CartItem, CartPreview } from '../types'

export function CartPage() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const voucherParam = params.get('voucher') ?? ''
  const cartQuery = useCart()
  const [voucherCode, setVoucherCode] = useState(voucherParam.toUpperCase())
  const [appliedVoucher, setAppliedVoucher] = useState('')
  const [preview, setPreview] = useState<CartPreview | null>(null)
  const [previewError, setPreviewError] = useState('')

  const items = cartQuery.data?.items ?? []
  const subtotal = cartQuery.data?.total ?? 0

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['cart'] })
    void queryClient.invalidateQueries({ queryKey: ['product-search'] })
  }

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) => api.put<CartItem>(`/cart/items/${id}`, { quantity }),
    onSuccess: () => {
      invalidate()
      if (appliedVoucher) void runPreview(appliedVoucher, true)
    },
    onError: (error) => toast({ title: 'Gagal mengubah jumlah', description: errorMessage(error), tone: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/cart/items/${id}`),
    onSuccess: () => {
      invalidate()
      toast({ title: 'Item dihapus dari keranjang', tone: 'success' })
    },
    onError: (error) => toast({ title: 'Gagal menghapus item', description: errorMessage(error), tone: 'error' }),
  })

  const runPreview = async (code: string, silent = false) => {
    setPreviewError('')
    try {
      const result = await api.post<CartPreview>('/cart/preview', { voucher_code: code.trim() })
      setPreview(result)
      setAppliedVoucher(code.trim())
      if (!silent) toast({ title: 'Voucher diterapkan', description: `Hemat ${formatRupiah(result.discount_amount)}`, tone: 'success' })
    } catch (error) {
      setPreview(null)
      setAppliedVoucher('')
      setPreviewError(errorMessage(error))
      if (!silent) toast({ title: 'Voucher tidak bisa dipakai', description: errorMessage(error), tone: 'error' })
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <div className="mx-auto max-w-md rounded-3xl border-[1.5px] border-ink bg-cream p-8 text-center shadow-hard-lg">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-butter-soft shadow-hard-sm">
            <ShoppingBag className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Masuk untuk lihat keranjang</h1>
          <p className="mt-2 text-sm text-ink-soft">Keranjang disimpan di akunmu, jadi bisa dilanjutkan dari perangkat mana pun.</p>
          <div className="mt-6 flex justify-center gap-2.5">
            <ButtonLink to="/masuk" variant="dark">
              Masuk
            </ButtonLink>
            <ButtonLink to="/daftar" variant="outline">
              Daftar
            </ButtonLink>
          </div>
        </div>
      </div>
    )
  }

  const discount = preview?.discount_amount ?? 0
  const total = preview?.total ?? subtotal
  const voucherActive = items.length > 0 ? appliedVoucher : ''

  return (
    <div className="container-page space-y-6 py-8 lg:py-10">
      <ShoppingSteps current={2} />

      <div className="mb-2">
        <p className="eyebrow">Langkah 2 · Keranjang</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Keranjang kamu</h1>
        <p className="mt-1 text-sm text-ink-soft">Cek item, atur jumlah, lalu pakai voucher kalau punya sebelum lanjut ke checkout.</p>
      </div>

      {cartQuery.isLoading ? (
        <Spinner label="Memuat keranjang…" />
      ) : cartQuery.isError ? (
        <ErrorState description={errorMessage(cartQuery.error)} onRetry={() => void cartQuery.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden />}
          title="Keranjang masih kosong"
          description="Yuk isi dengan barang yang kamu suka. Mulai dari katalog produk pilihan."
          action={
            <ButtonLink to="/" variant="dark" size="sm">
              Jelajahi etalase <ArrowRight className="size-3.5" aria-hidden />
            </ButtonLink>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
          <section className="space-y-3" aria-label="Daftar item keranjang">
            {items.map((item) => {
              const image = resolveImageUrl(item.image_url)
              const unitPrice = item.flash_sale_price ?? item.price
              const busy = (updateMutation.isPending && updateMutation.variables?.id === item.id) || deleteMutation.isPending
              return (
                <article
                  key={item.id}
                  className={cn(
                    'flex gap-3 rounded-2xl border-[1.5px] border-ink bg-cream p-3 shadow-hard-sm sm:gap-4 sm:p-4',
                    busy && 'opacity-60',
                  )}
                >
                  <Link
                    to={`/produk/${item.product_id}`}
                    className="size-22 shrink-0 overflow-hidden rounded-xl border-[1.5px] border-ink bg-butter-soft sm:size-24"
                  >
                    {image ? (
                      <img src={image} alt={item.product_name} className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center font-display text-2xl font-extrabold text-ink/40">
                        {item.product_name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/produk/${item.product_id}`}
                          className="line-clamp-2 font-display text-[15px] leading-snug font-bold tracking-tight hover:text-cobalt"
                        >
                          {item.product_name}
                        </Link>
                        <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
                          {item.variant_sku}
                          {item.options?.length ? ` · ${item.options.map((o) => `${o.name}: ${o.value}`).join(', ')}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(item.id)}
                        disabled={busy}
                        aria-label={`Hapus ${item.product_name} dari keranjang`}
                        className="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-soft transition hover:bg-tangerine-soft hover:text-ink"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </button>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {item.flash_sale_price != null && item.flash_available > 0 ? (
                        <Badge tone="tangerine">Flash sale</Badge>
                      ) : null}
                      <span className="font-mono text-[11px] text-ink-soft">
                        Stok tersedia {item.stock}
                      </span>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateMutation.mutate({ id: item.id, quantity: Math.max(1, item.quantity - 1) })}
                          disabled={busy || item.quantity <= 1}
                          aria-label="Kurangi jumlah"
                          className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-ink bg-paper transition hover:bg-butter-soft disabled:opacity-40"
                        >
                          <Minus className="size-3.5" aria-hidden />
                        </button>
                        <span className="w-8 text-center font-mono text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
                          disabled={busy || item.quantity >= item.stock}
                          aria-label="Tambah jumlah"
                          className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-ink bg-paper transition hover:bg-butter-soft disabled:opacity-40"
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="font-display text-lg leading-none font-extrabold tracking-tight">{formatRupiah(item.subtotal)}</p>
                        <p className="font-mono text-[11px] text-ink-soft">
                          {formatRupiah(unitPrice)} / item
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </section>

          <aside className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard sm:p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-extrabold tracking-tight">Ringkasan pesanan</h2>

            <div className="space-y-2 rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-paper p-3.5">
              <label htmlFor="voucher" className="flex items-center gap-1.5 text-[13px] font-semibold">
                <TicketPercent className="size-4" aria-hidden /> Kode voucher <span className="font-normal text-ink-soft">(opsional)</span>
              </label>
              <div className="flex gap-2">
                <Input
                  id="voucher"
                  value={voucherCode}
                  onChange={(event) => setVoucherCode(event.target.value.toUpperCase())}
                  placeholder="mis. HEMAT20RB"
                  className="font-mono uppercase"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    if (!voucherCode.trim()) {
                      setPreview(null)
                      setAppliedVoucher('')
                      setPreviewError('')
                      return
                    }
                    void runPreview(voucherCode)
                  }}
                >
                  Pakai
                </Button>
              </div>
              {previewError ? <p className="text-xs font-medium text-tangerine">{previewError}</p> : null}
              {voucherActive ? (
                <p className="text-xs font-medium text-cobalt">
                  Voucher <span className="font-mono font-bold">{voucherActive}</span> aktif.
                </p>
              ) : null}
            </div>

            <dl className="space-y-2 border-t-[1.5px] border-dashed border-ink/30 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-soft">Subtotal</dt>
                <dd className="font-semibold">{formatRupiah(preview?.subtotal ?? subtotal)}</dd>
              </div>
              {discount > 0 ? (
                <div className="flex justify-between text-cobalt">
                  <dt>Diskon voucher</dt>
                  <dd className="font-semibold">−{formatRupiah(discount)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-ink-soft">Ongkir</dt>
                <dd className="font-mono text-xs text-ink-soft">dihitung saat kirim</dd>
              </div>
              <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-3">
                <dt className="font-display text-lg font-bold">Total</dt>
                <dd className="font-display text-2xl font-extrabold tracking-tight">{formatRupiah(total)}</dd>
              </div>
            </dl>

            <Button
              size="lg"
              className="w-full"
              onClick={() =>
                navigate(`/checkout${voucherActive ? `?voucher=${encodeURIComponent(voucherActive)}` : ''}`)
              }
            >
              Lanjut ke Checkout · langkah 3 <ArrowRight className="size-4" aria-hidden />
            </Button>

            <p className="flex items-start gap-1.5 text-[11px] leading-snug text-ink-soft">
              <Truck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Di langkah berikutnya kamu pilih alamat pengiriman, lalu buat pesanan dan bayar.
            </p>
          </aside>
        </div>
      )}
    </div>
  )
}
