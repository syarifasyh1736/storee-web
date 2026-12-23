import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Check, CreditCard, MapPin, Plus, ShoppingBag, TicketPercent } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useCart } from '../hooks/useCatalog'
import { AddressFormModal } from '../components/account/AddressFormModal'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { ShoppingSteps } from '../components/ui/Steps'
import { cn, formatRupiah, resolveImageUrl } from '../lib/utils'
import type { Address, CartPreview, Order } from '../types'

function SectionCard({
  step,
  title,
  done = false,
  children,
}: {
  step: number
  title: string
  done?: boolean
  children: React.ReactNode
}) {
  return (
    <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight">
          <span
            className={cn(
              'flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink font-mono text-xs font-bold',
              done ? 'bg-lime' : 'bg-paper',
            )}
          >
            {done ? <Check className="size-3.5" aria-hidden /> : step}
          </span>
          {title}
        </h2>
      </div>
      {children}
    </section>
  )
}

export function CheckoutPage() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const voucherParam = (params.get('voucher') ?? '').trim().toUpperCase()
  const cartQuery = useCart()
  const [addressId, setAddressId] = useState<number | null>(null)
  const [voucherCode, setVoucherCode] = useState('')
  const [preview, setPreview] = useState<CartPreview | null>(null)
  const [voucherError, setVoucherError] = useState('')
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const autoApplied = useRef(false)

  const addressesQuery = useQuery({
    queryKey: ['addresses'],
    queryFn: ({ signal }) => api.get<Address[]>('/addresses', signal),
    enabled: isAuthenticated,
  })

  const addresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data])
  const effectiveAddressId = addressId ?? addresses.find((address) => address.is_default)?.id ?? addresses[0]?.id ?? null

  const items = cartQuery.data?.items ?? []
  const subtotal = cartQuery.data?.total ?? 0

  // Voucher hanya diterapkan di keranjang; kodenya dibawa lewat ?voucher=... dan dicek ulang di sini.
  useEffect(() => {
    if (autoApplied.current || !voucherParam || items.length === 0) return
    autoApplied.current = true
    void (async () => {
      try {
        const result = await api.post<CartPreview>('/cart/preview', { voucher_code: voucherParam })
        setPreview(result)
        setVoucherCode(voucherParam)
      } catch (error) {
        setVoucherError(errorMessage(error))
      }
    })()
  }, [voucherParam, items.length])

  const orderMutation = useMutation({
    mutationFn: () =>
      api.post<Order>('/orders', {
        address_id: effectiveAddressId,
        voucher_code: voucherCode || undefined,
      }),
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      toast({ title: `Pesanan #${order.id} dibuat`, description: 'Langkah berikutnya: selesaikan pembayaran.', tone: 'success' })
      navigate(`/pesanan/${order.id}`)
    },
    onError: (error) => {
      toast({ title: 'Gagal membuat pesanan', description: errorMessage(error), tone: 'error' })
    },
  })

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === effectiveAddressId),
    [addresses, effectiveAddressId],
  )
  const discount = preview?.discount_amount ?? 0
  const total = preview?.total ?? subtotal
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden />}
          title="Masuk dulu untuk checkout"
          description="Pesanan terikat ke akunmu supaya bisa dilacak."
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  if (cartQuery.isLoading) return <div className="container-page py-14"><Spinner label="Menyiapkan checkout…" /></div>

  if (items.length === 0) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<ShoppingBag className="size-6" aria-hidden />}
          title="Keranjang kosong, belum bisa checkout"
          description="Tambahkan minimal satu produk dulu."
          action={
            <ButtonLink to="/" variant="dark" size="sm">
              Ke etalase
            </ButtonLink>
          }
        />
      </div>
    )
  }

  return (
    <div className="container-page space-y-6 py-8 lg:py-10">
      <ShoppingSteps current={3} />

      <Link to={voucherCode ? `/cart?voucher=${encodeURIComponent(voucherCode)}` : '/cart'} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Kembali ke keranjang
      </Link>

      <div className="mx-auto w-full max-w-3xl space-y-6">
        <div>
          <p className="eyebrow">Langkah 3 · Checkout</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Checkout</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tiga hal saja: pilih alamat, cek ringkasan, lalu buat pesanan. Pembayaran dilakukan setelah ini.
          </p>
        </div>

        <SectionCard step={1} title="Pilih alamat pengiriman" done={Boolean(effectiveAddressId)}>
          <div className="mb-3 flex justify-end">
            <Button variant="outline" size="sm" onClick={() => setAddressModalOpen(true)}>
              <Plus className="size-3.5" aria-hidden /> Alamat baru
            </Button>
          </div>

          {addressesQuery.isLoading ? (
            <Spinner label="Memuat alamat…" className="py-8" />
          ) : addressesQuery.isError ? (
            <ErrorState description={errorMessage(addressesQuery.error)} onRetry={() => void addressesQuery.refetch()} />
          ) : addresses.length === 0 ? (
            <div className="rounded-2xl border-[1.5px] border-dashed border-ink/30 bg-paper p-6 text-center">
              <MapPin className="mx-auto mb-2 size-6 text-ink-soft" aria-hidden />
              <p className="font-semibold">Belum ada alamat tersimpan</p>
              <p className="mt-1 text-sm text-ink-soft">Tambahkan alamat pertama untuk melanjutkan pengiriman.</p>
              <Button size="sm" className="mt-4" onClick={() => setAddressModalOpen(true)}>
                <Plus className="size-3.5" aria-hidden /> Tambah alamat
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {addresses.map((address) => {
                const active = address.id === effectiveAddressId
                return (
                  <button
                    key={address.id}
                    type="button"
                    onClick={() => setAddressId(address.id)}
                    aria-pressed={active}
                    className={cn(
                      'relative rounded-2xl border-[1.5px] p-4 text-left transition',
                      active ? 'border-ink bg-butter-soft shadow-hard-sm' : 'border-ink/20 bg-paper hover:border-ink',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{address.recipient_name}</p>
                        <p className="font-mono text-[11px] text-ink-soft">{address.phone}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {address.is_default ? <Badge tone="lime">Utama</Badge> : null}
                        {active ? (
                          <span className="flex size-5 items-center justify-center rounded-full border-[1.5px] border-ink bg-ink text-cream">
                            <Check className="size-3" aria-hidden />
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <p className="mt-2 text-sm leading-snug text-ink-soft">
                      {address.detail}, {address.district}, {address.city}, {address.province} {address.postal_code}
                    </p>
                  </button>
                )
              })}
            </div>
          )}
        </SectionCard>

        <SectionCard step={2} title="Ringkasan pesanan">
          <div className="divide-y-[1.5px] divide-dashed divide-ink/20">
            {items.map((item) => {
              const image = resolveImageUrl(item.image_url)
              return (
                <div key={item.id} className="flex items-center gap-3 py-3.5 first:pt-0">
                  <span className="size-12 shrink-0 overflow-hidden rounded-xl border-[1.5px] border-ink bg-butter-soft">
                    {image ? (
                      <img src={image} alt="" className="size-full object-cover" />
                    ) : (
                      <span className="flex size-full items-center justify-center font-display font-extrabold text-ink/40">
                        {item.product_name.slice(0, 1)}
                      </span>
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{item.product_name}</p>
                    <p className="font-mono text-[11px] text-ink-soft">
                      {item.quantity}× {item.variant_sku}
                      {item.flash_sale_price != null && item.flash_available > 0 ? ' · harga flash sale' : ''}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-semibold">{formatRupiah(item.subtotal)}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-paper px-3.5 py-3 text-sm">
            <span className="flex items-center gap-2">
              <TicketPercent className="size-4 text-ink-soft" aria-hidden />
              {voucherCode ? (
                <span>
                  Voucher <span className="font-mono font-bold">{voucherCode}</span> dipakai
                </span>
              ) : voucherError ? (
                <span className="font-medium text-tangerine">Voucher {voucherParam} tidak bisa dipakai: {voucherError}</span>
              ) : (
                <span className="text-ink-soft">Tanpa voucher</span>
              )}
            </span>
            <Link
              to={voucherCode ? `/cart?voucher=${encodeURIComponent(voucherCode)}` : '/cart'}
              className="text-xs font-semibold text-cobalt underline underline-offset-4 hover:text-cobalt-dark"
            >
              {voucherCode ? 'Ganti di keranjang' : 'Pakai voucher di keranjang'}
            </Link>
          </div>

          <dl className="mt-4 space-y-2 border-t-[1.5px] border-ink pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal ({itemCount} item)</dt>
              <dd className="font-semibold">{formatRupiah(preview?.subtotal ?? subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-cobalt">
                <dt>Diskon voucher</dt>
                <dd className="font-semibold">−{formatRupiah(discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-3">
              <dt className="font-display text-lg font-bold">Total pembayaran</dt>
              <dd className="font-display text-3xl font-extrabold tracking-tight">{formatRupiah(total)}</dd>
            </div>
          </dl>
        </SectionCard>

        <SectionCard step={3} title="Buat pesanan">
          {selectedAddress ? (
            <p className="rounded-xl border-[1.5px] border-ink/15 bg-paper p-3 text-xs leading-snug text-ink-soft">
              Dikirim ke <span className="font-semibold text-ink">{selectedAddress.recipient_name}</span> — {selectedAddress.detail},{' '}
              {selectedAddress.city} {selectedAddress.postal_code}
            </p>
          ) : (
            <p className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft p-3 text-sm font-medium">
              Pilih atau tambah alamat dulu di langkah 1 sebelum membuat pesanan.
            </p>
          )}

          <Button
            size="lg"
            className="mt-4 w-full"
            disabled={!effectiveAddressId}
            loading={orderMutation.isPending}
            onClick={() => orderMutation.mutate()}
          >
            Buat pesanan &amp; lanjut bayar <ArrowRight className="size-4" aria-hidden />
          </Button>
          <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-ink-soft">
            <CreditCard className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            Setelah pesanan dibuat, kamu langsung diarahkan ke langkah 4 (Bayar). Selesaikan pembayaran sebelum batas waktu
            supaya pesanan tidak dibatalkan otomatis.
          </p>
        </SectionCard>
      </div>

      {addressModalOpen ? (
        <AddressFormModal
          key="new-address"
          onClose={() => setAddressModalOpen(false)}
          onSaved={(address) => {
            setAddressId(address.id)
            setAddressModalOpen(false)
          }}
        />
      ) : null}
    </div>
  )
}
