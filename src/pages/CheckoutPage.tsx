import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Check, MapPin, Plus, ShoppingBag, TicketPercent } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useCart } from '../hooks/useCatalog'
import { AddressFormModal } from '../components/account/AddressFormModal'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { Input } from '../components/ui/Field'
import { cn, formatRupiah, resolveImageUrl } from '../lib/utils'
import type { Address, CartPreview, Order } from '../types'

export function CheckoutPage() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [params] = useSearchParams()
  const voucherParam = (params.get('voucher') ?? '').toUpperCase()
  const cartQuery = useCart()
  const [addressId, setAddressId] = useState<number | null>(null)
  const [voucherInput, setVoucherInput] = useState(voucherParam)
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

  // Voucher yang sudah dipakai di keranjang dibawa lewat ?voucher=... dan dicek ulang di sini.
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

  const applyVoucher = async () => {
    setVoucherError('')
    const code = voucherInput.trim().toUpperCase()
    if (!code) {
      setVoucherCode('')
      setPreview(null)
      return
    }
    try {
      const result = await api.post<CartPreview>('/cart/preview', { voucher_code: code })
      setPreview(result)
      setVoucherCode(code)
      toast({ title: 'Voucher diterapkan', description: `Hemat ${formatRupiah(result.discount_amount)}`, tone: 'success' })
    } catch (error) {
      setPreview(null)
      setVoucherCode('')
      setVoucherError(errorMessage(error))
    }
  }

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
      toast({ title: `Pesanan #${order.id} dibuat`, description: 'Selesaikan pembayaran sebelum batas waktu.', tone: 'success' })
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
    <div className="container-page py-8 lg:py-10">
      <Link to="/cart" className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Kembali ke keranjang
      </Link>

      <div className="mb-8">
        <p className="eyebrow">Langkah terakhir</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Checkout</h1>
        <p className="mt-1 text-sm text-ink-soft">Pilih alamat pengiriman dan pakai voucher kalau punya.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-extrabold tracking-tight">1. Alamat pengiriman</h2>
              <Button variant="outline" size="sm" onClick={() => setAddressModalOpen(true)}>
                <Plus className="size-3.5" aria-hidden /> Alamat baru
              </Button>
            </div>

            {addressesQuery.isLoading ? (
              <Spinner label="Memuat alamat…" className="py-8" />
            ) : addressesQuery.isError ? (
              <ErrorState description={errorMessage(addressesQuery.error)} onRetry={() => void addressesQuery.refetch()} />
            ) : addresses.length === 0 ? (
              <div className="rounded-2xl border-[1.5px] border-dashed border-ink/30 bg-cream p-6 text-center">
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
                      className={cn(
                        'relative rounded-2xl border-[1.5px] p-4 text-left transition',
                        active ? 'border-ink bg-butter-soft shadow-hard-sm' : 'border-ink/20 bg-cream hover:border-ink',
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
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-extrabold tracking-tight">2. Produk yang dipesan</h2>
            <div className="divide-y-[1.5px] divide-dashed divide-ink/20 rounded-2xl border-[1.5px] border-ink bg-cream">
              {items.map((item) => {
                const image = resolveImageUrl(item.image_url)
                return (
                  <div key={item.id} className="flex items-center gap-3 p-3.5">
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
                      </p>
                    </div>
                    <p className="font-mono text-sm font-semibold">{formatRupiah(item.subtotal)}</p>
                  </div>
                )
              })}
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-extrabold tracking-tight">3. Voucher</h2>
            <div className="rounded-2xl border-[1.5px] border-ink bg-cream p-4">
              <div className="flex gap-2">
                <Input
                  value={voucherInput}
                  onChange={(event) => setVoucherInput(event.target.value.toUpperCase())}
                  placeholder="Kode voucher (opsional)"
                  className="font-mono uppercase"
                  aria-label="Kode voucher"
                />
                <Button variant="outline" onClick={() => void applyVoucher()}>
                  <TicketPercent className="size-4" aria-hidden /> Pakai
                </Button>
              </div>
              {voucherError ? <p className="mt-2 text-xs font-medium text-tangerine">{voucherError}</p> : null}
              {voucherCode ? (
                <p className="mt-2 text-xs font-medium text-cobalt">
                  Voucher <span className="font-mono font-bold">{voucherCode}</span> akan dipakai saat pesanan dibuat.
                </p>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-extrabold tracking-tight">Total pembayaran</h2>

          {selectedAddress ? (
            <div className="rounded-xl border-[1.5px] border-ink/15 bg-paper p-3 text-xs leading-snug text-ink-soft">
              <p className="font-semibold text-ink">Kirim ke {selectedAddress.recipient_name}</p>
              <p className="mt-0.5">
                {selectedAddress.detail}, {selectedAddress.city}
              </p>
            </div>
          ) : null}

          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal ({items.reduce((sum, item) => sum + item.quantity, 0)} item)</dt>
              <dd className="font-semibold">{formatRupiah(preview?.subtotal ?? subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-cobalt">
                <dt>Diskon voucher</dt>
                <dd className="font-semibold">−{formatRupiah(discount)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-3">
              <dt className="font-display text-lg font-bold">Total</dt>
              <dd className="font-display text-2xl font-extrabold tracking-tight">{formatRupiah(total)}</dd>
            </div>
          </dl>

          <Button
            size="lg"
            className="w-full"
            disabled={!effectiveAddressId}
            loading={orderMutation.isPending}
            onClick={() => orderMutation.mutate()}
          >
            Buat pesanan <ArrowRight className="size-4" aria-hidden />
          </Button>
          {!effectiveAddressId ? <p className="text-xs font-medium text-tangerine">Pilih atau tambah alamat dulu.</p> : null}
          <p className="text-[11px] leading-snug text-ink-soft">
            Setelah pesanan dibuat, kamu punya batas waktu untuk membayar sebelum pesanan otomatis dibatalkan.
          </p>
        </aside>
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
