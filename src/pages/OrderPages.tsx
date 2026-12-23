import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  PackageCheck,
  ReceiptText,
  Truck,
  XCircle,
  Zap,
} from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { Modal } from '../components/ui/Modal'
import { ShoppingSteps } from '../components/ui/Steps'
import { cn, countdown, formatDateTime, formatRupiah, orderStatusMeta } from '../lib/utils'
import type { Order, Payment, Shipment } from '../types'

export function CountdownPill({ target }: { target: string }) {
  const [, force] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => force((n) => n + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const text = countdown(target)
  return (
    <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-butter px-2.5 py-0.5 font-mono text-[11px] font-semibold">
      <Clock className="size-3" aria-hidden /> {text === 'habis' ? 'waktu habis' : `${text} lagi`}
    </span>
  )
}

const orderFilters = [
  { key: 'all', label: 'Semua', statuses: null },
  { key: 'pending_payment', label: 'Perlu dibayar', statuses: ['pending_payment'] },
  { key: 'paid', label: 'Diproses', statuses: ['paid'] },
  { key: 'shipped', label: 'Dikirim', statuses: ['shipped'] },
  { key: 'completed', label: 'Selesai', statuses: ['completed'] },
  { key: 'cancelled', label: 'Dibatalkan', statuses: ['cancelled'] },
] as const

export function OrdersPage() {
  const { isAuthenticated } = useAuth()
  const [filter, setFilter] = useState<(typeof orderFilters)[number]['key']>('all')
  const query = useQuery({
    queryKey: ['orders'],
    queryFn: ({ signal }) => api.get<{ items: Order[] }>('/orders?limit=50', signal),
    enabled: isAuthenticated,
  })

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<ReceiptText className="size-6" aria-hidden />}
          title="Masuk untuk melihat pesanan"
          description="Semua pesanan yang kamu buat tercatat di akunmu."
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  const orders = query.data?.items ?? []
  const activeFilter = orderFilters.find((item) => item.key === filter) ?? orderFilters[0]
  const filteredOrders = activeFilter.statuses
    ? orders.filter((order) => (activeFilter.statuses as readonly string[]).includes(order.status))
    : orders
  const countFor = (statuses: readonly string[] | null) =>
    statuses ? orders.filter((order) => statuses.includes(order.status)).length : orders.length

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-6">
        <p className="eyebrow">Riwayat belanja</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Pesanan saya</h1>
        <p className="mt-1 text-sm text-ink-soft">Pilih pesanan untuk melihat langkah berikutnya (bayar, lacak, atau terima).</p>
      </div>

      {query.isLoading ? (
        <Spinner label="Memuat pesanan…" />
      ) : query.isError ? (
        <ErrorState description={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="size-6" aria-hidden />}
          title="Belum ada pesanan"
          description="Pesanan yang kamu buat setelah checkout akan muncul di sini."
          action={
            <ButtonLink to="/" variant="dark" size="sm">
              Mulai belanja
            </ButtonLink>
          }
        />
      ) : (
        <>
          <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Filter status pesanan">
            {orderFilters.map((item) => {
              const count = countFor(item.statuses)
              const active = filter === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.key)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] px-3.5 py-2 text-sm font-semibold transition',
                    active ? 'border-ink bg-ink text-cream shadow-hard-sm' : 'border-ink/20 bg-cream hover:border-ink',
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      'rounded-full px-1.5 font-mono text-[10px] font-bold',
                      active ? 'bg-cream/15' : 'bg-ink/8 text-ink-soft',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          {filteredOrders.length === 0 ? (
            <EmptyState
              icon={<ReceiptText className="size-6" aria-hidden />}
              title="Tidak ada pesanan di status ini"
              description="Coba pilih filter lain atau lihat semua pesanan."
              action={
                <Button variant="outline" size="sm" onClick={() => setFilter('all')}>
                  Lihat semua pesanan
                </Button>
              }
            />
          ) : (
            <div className="grid gap-3.5">
              {filteredOrders.map((order) => {
                const meta = orderStatusMeta(order.status)
                const count = (order.items ?? []).reduce((sum, item) => sum + item.quantity, 0)
                const first = order.items?.[0]
                return (
                  <Link
                    key={order.id}
                    to={`/pesanan/${order.id}`}
                    className="group rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm transition hover:-translate-y-0.5 hover:shadow-hard sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-lg font-extrabold tracking-tight">Pesanan #{order.id}</span>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {order.status === 'pending_payment' ? <CountdownPill target={order.expires_at} /> : null}
                      </div>
                      <span className="font-mono text-[11px] text-ink-soft">{formatDateTime(order.created_at)}</span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 text-sm text-ink-soft">
                        {first ? (
                          <p className="truncate">
                            <span className="font-semibold text-ink">{first.product_name}</span>
                            {count > first.quantity ? ` dan ${count - first.quantity} item lain` : ''}
                          </p>
                        ) : (
                          <p>Tanpa item</p>
                        )}
                        <p className="mt-0.5 font-mono text-[11px]">
                          {count} item · total {formatRupiah(order.total)}
                          {order.discount_amount > 0 ? ` · hemat ${formatRupiah(order.discount_amount)}` : ''}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-cobalt group-hover:underline">
                        {order.status === 'pending_payment'
                          ? 'Lanjut bayar'
                          : order.status === 'shipped'
                            ? 'Lacak & terima'
                            : order.status === 'paid'
                              ? 'Lihat status'
                              : order.status === 'completed'
                                ? 'Lihat detail'
                                : 'Lihat detail'}
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}
    </div>
  )
}

function PayModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [method, setMethod] = useState<'mock_card' | 'mock_bank'>('mock_card')
  const [payment, setPayment] = useState<Payment | null>(null)
  const [error, setError] = useState('')

  const payMutation = useMutation({
    mutationFn: () => api.post<Payment>(`/orders/${order.id}/pay`, { method }),
    onSuccess: (result) => {
      setPayment(result)
      void queryClient.invalidateQueries({ queryKey: ['order', order.id] })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const confirmMutation = useMutation({
    mutationFn: () => api.post<Payment>(`/payments/${payment!.id}/confirm?token=${encodeURIComponent(payment!.token)}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['order', order.id] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications'] })
      void queryClient.invalidateQueries({ queryKey: ['notifications-unread'] })
      toast({ title: 'Pembayaran berhasil (simulasi)', description: 'Status pesanan berubah menjadi sudah dibayar.', tone: 'success' })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
  })

  return (
    <Modal
      open
      onClose={onClose}
      title={payment ? 'Selesaikan pembayaran' : 'Pilih cara bayar'}
      description={`Pesanan #${order.id} · total ${formatRupiah(order.total)}`}
    >
      {!payment ? (
        <div className="space-y-4">
          <div className="grid gap-2.5">
            {(
              [
                { value: 'mock_card', title: 'Kartu kredit (simulasi)', text: 'Cocok untuk mencoba alur kartu tanpa data sungguhan.' },
                { value: 'mock_bank', title: 'Transfer bank (simulasi)', text: 'Meniru virtual account; tidak ada uang berpindah.' },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setMethod(option.value)}
                className={cn(
                  'flex items-start gap-3 rounded-2xl border-[1.5px] p-4 text-left transition',
                  method === option.value ? 'border-ink bg-butter-soft shadow-hard-sm' : 'border-ink/20 bg-paper hover:border-ink',
                )}
              >
                <CreditCard className="mt-0.5 size-5 shrink-0" aria-hidden />
                <div>
                  <p className="font-semibold">{option.title}</p>
                  <p className="text-sm text-ink-soft">{option.text}</p>
                </div>
              </button>
            ))}
          </div>

          {error ? (
            <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
              {error}
            </p>
          ) : null}

          <Button size="lg" className="w-full" loading={payMutation.isPending} onClick={() => payMutation.mutate()}>
            <CreditCard className="size-4" aria-hidden /> Buat tagihan
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-2xl border-[1.5px] border-ink bg-butter-soft p-4">
            <p className="eyebrow">Total tagihan</p>
            <p className="mt-1 font-display text-3xl font-extrabold tracking-tight">{formatRupiah(payment.amount)}</p>
            <p className="mt-2 font-mono text-[11px] text-ink-soft">
              metode {payment.method} · status {payment.status} · id #{payment.id}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-ink-soft">
            Ini mode simulasi: tekan tombol di bawah untuk meniru callback gateway yang mengonfirmasi pembayaran. Di produksi,
            langkah ini dilakukan oleh penyedia pembayaran.
          </p>

          {error ? (
            <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
              {error}
            </p>
          ) : null}

          <Button size="lg" className="w-full" loading={confirmMutation.isPending} onClick={() => confirmMutation.mutate()}>
            <CheckCircle2 className="size-4" aria-hidden /> Konfirmasi pembayaran
          </Button>
          <button
            type="button"
            onClick={() => setPayment(null)}
            className="w-full text-center text-xs font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Ganti metode
          </button>
        </div>
      )}
    </Modal>
  )
}

export function OrderDetailPage() {
  const { id } = useParams()
  const orderId = Number(id)
  const { isAuthenticated, user } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [payOpen, setPayOpen] = useState(false)

  const orderQuery = useQuery({
    queryKey: ['order', orderId],
    queryFn: ({ signal }) => api.get<Order>(`/orders/${orderId}`, signal),
    enabled: isAuthenticated && Number.isFinite(orderId),
    refetchInterval: (query) => (query.state.data?.status === 'pending_payment' ? 10_000 : false),
  })

  const shipmentQuery = useQuery({
    queryKey: ['shipment', orderId],
    queryFn: ({ signal }) => api.get<Shipment>(`/orders/${orderId}/shipment`, signal),
    enabled: isAuthenticated && Number.isFinite(orderId) && ['shipped', 'completed'].includes(orderQuery.data?.status ?? ''),
    retry: false,
  })

  const cancelMutation = useMutation({
    mutationFn: () => api.post<Order>(`/orders/${orderId}/cancel`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['order', orderId] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
      toast({ title: 'Pesanan dibatalkan', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal membatalkan', description: errorMessage(err), tone: 'error' }),
  })

  const completeMutation = useMutation({
    mutationFn: () => api.post<Shipment>(`/orders/${orderId}/complete`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['order', orderId] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      void queryClient.invalidateQueries({ queryKey: ['shipment', orderId] })
      toast({ title: 'Pesanan selesai', description: 'Terima kasih sudah belanja!', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Belum bisa menyelesaikan pesanan', description: errorMessage(err), tone: 'error' }),
  })

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<ReceiptText className="size-6" aria-hidden />}
          title="Masuk untuk melihat detail pesanan"
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  if (orderQuery.isLoading) return <div className="container-page py-14"><Spinner label="Memuat pesanan…" /></div>

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <div className="container-page py-14">
        <ErrorState
          title="Pesanan tidak ditemukan"
          description={errorMessage(orderQuery.error)}
          onRetry={() => void orderQuery.refetch()}
        />
        <div className="mt-6 flex justify-center">
          <ButtonLink to="/orders" variant="outline">
            <ArrowLeft className="size-4" aria-hidden /> Semua pesanan
          </ButtonLink>
        </div>
      </div>
    )
  }

  const order = orderQuery.data
  const meta = orderStatusMeta(order.status)
  const shipment = shipmentQuery.data
  const stepCurrent = order.status === 'pending_payment' || order.status === 'cancelled' ? 4 : 5
  const allDone = order.status === 'completed'

  return (
    <div className="container-page space-y-6 py-8 lg:py-10">
      <ShoppingSteps current={stepCurrent} allDone={allDone} />

      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft transition hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden /> Semua pesanan
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
        <div>
          <p className="eyebrow">Detail pesanan</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Pesanan #{order.id}</h1>
          <p className="mt-1 font-mono text-[11px] text-ink-soft">Dibuat {formatDateTime(order.created_at)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          {order.status === 'pending_payment' ? <CountdownPill target={order.expires_at} /> : null}
        </div>
      </header>

      {/* Kotak "langkah berikutnya": satu aksi utama yang harus dilakukan pembeli saat ini. */}
      {order.status === 'pending_payment' ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[1.5px] border-ink bg-ink p-5 text-cream shadow-hard-sm sm:p-6">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-lime">Langkah berikutnya · 4 dari 5</p>
            <p className="mt-1 font-display text-2xl font-extrabold tracking-tight">Bayar pesanan ini</p>
            <p className="mt-1 max-w-xl text-sm text-cream/75">
              Selesaikan pembayaran sebelum <span className="font-semibold text-cream">{formatDateTime(order.expires_at)}</span>. Lewat
              dari itu pesanan dibatalkan otomatis dan stok dikembalikan.
            </p>
          </div>
          <Button size="lg" variant="accent" onClick={() => setPayOpen(true)}>
            <CreditCard className="size-4" aria-hidden /> Bayar sekarang
          </Button>
        </section>
      ) : null}

      {order.status === 'paid' ? (
        <section className="flex items-start gap-3 rounded-3xl border-[1.5px] border-ink bg-butter-soft p-5 shadow-hard-sm sm:p-6">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream">
            <Zap className="size-5" aria-hidden />
          </span>
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">Langkah berikutnya · menunggu penjual</p>
            <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight">Pembayaran diterima</p>
            <p className="mt-1 text-sm text-ink-soft">
              Penjual akan menyiapkan dan mengirim paketmu. Begitu dikirim, nomor resi dan tombol konfirmasi penerimaan muncul di
              halaman ini.
            </p>
          </div>
        </section>
      ) : null}

      {order.status === 'shipped' ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[1.5px] border-ink bg-lime p-5 shadow-hard-sm sm:p-6">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">Langkah berikutnya · 5 dari 5</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold tracking-tight">Paket sedang dikirim</p>
            <p className="mt-1 max-w-xl text-sm text-ink-soft">
              {shipment
                ? `Kurir ${shipment.courier}${shipment.service ? ` (${shipment.service})` : ''} · resi ${shipment.tracking_number}. `
                : ''}
              Kalau paket sudah sampai, tekan tombol di samping supaya pesanan selesai dan kamu bisa menulis ulasan.
            </p>
          </div>
          <Button size="lg" variant="dark" loading={completeMutation.isPending} onClick={() => completeMutation.mutate()}>
            <PackageCheck className="size-4" aria-hidden /> Pesanan sudah diterima
          </Button>
        </section>
      ) : null}

      {order.status === 'completed' ? (
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[1.5px] border-ink bg-mint p-5 shadow-hard-sm sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-cream">
              <CheckCircle2 className="size-5" aria-hidden />
            </span>
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">Selesai · semua langkah tuntas</p>
              <p className="mt-0.5 font-display text-xl font-extrabold tracking-tight">Pesanan selesai</p>
              <p className="mt-1 text-sm text-ink-soft">Terima kasih sudah belanja. Buka halaman produk untuk menulis ulasan.</p>
            </div>
          </div>
          {(order.items ?? [])[0] ? (
            <ButtonLink to={`/produk/${order.items![0].product_id}#ulasan`} variant="dark" size="sm">
              Tulis ulasan
            </ButtonLink>
          ) : null}
        </section>
      ) : null}

      {order.status === 'cancelled' ? (
        <div className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink bg-tangerine-soft p-4">
          <XCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">Pesanan ini sudah dibatalkan</p>
            <p className="text-sm text-ink-soft">
              Stok sudah dikembalikan ke penjual. Kalau kamu masih ingin barangnya, buat pesanan baru dari keranjang.
            </p>
          </div>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
            <h2 className="mb-4 font-display text-xl font-extrabold tracking-tight">Item pesanan</h2>
            <div className="divide-y-[1.5px] divide-dashed divide-ink/20">
              {(order.items ?? []).map((item) => (
                <div key={item.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-butter-soft font-display font-extrabold text-ink/50">
                    {item.product_name.slice(0, 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/produk/${item.product_id}`} className="font-semibold hover:text-cobalt">
                      {item.product_name}
                    </Link>
                    <p className="font-mono text-[11px] text-ink-soft">
                      {item.variant_sku}
                      {item.options?.length ? ` · ${item.options.map((o) => `${o.name}: ${o.value}`).join(', ')}` : ''}
                    </p>
                    <p className="mt-1 text-sm text-ink-soft">
                      {item.quantity}× {formatRupiah(item.unit_price)}
                      {item.flash_quantity > 0 ? ' (harga flash sale)' : ''}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-semibold">{formatRupiah(item.subtotal)}</p>
                </div>
              ))}
            </div>
          </section>

          {shipment ? (
            <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
              <h2 className="mb-3 flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
                <Truck className="size-5" aria-hidden /> Pengiriman
              </h2>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-mono text-[11px] text-ink-soft">Kurir</dt>
                  <dd className="font-semibold">
                    {shipment.courier} {shipment.service ? `· ${shipment.service}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-soft">Nomor resi</dt>
                  <dd className="font-mono font-semibold">{shipment.tracking_number}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-soft">Status</dt>
                  <dd>
                    <Badge tone={shipment.status === 'delivered' ? 'success' : 'info'}>{shipment.status}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] text-ink-soft">Dikirim</dt>
                  <dd className="font-semibold">{formatDateTime(shipment.shipped_at)}</dd>
                </div>
              </dl>
            </section>
          ) : null}
        </div>

        <aside className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard sm:p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-xl font-extrabold tracking-tight">Ringkasan</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink-soft">Subtotal</dt>
              <dd className="font-semibold">{formatRupiah(order.subtotal)}</dd>
            </div>
            {order.discount_amount > 0 ? (
              <div className="flex justify-between text-cobalt">
                <dt>Voucher {order.voucher_code ? <span className="font-mono">({order.voucher_code})</span> : null}</dt>
                <dd className="font-semibold">−{formatRupiah(order.discount_amount)}</dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between border-t-[1.5px] border-ink pt-3">
              <dt className="font-display text-lg font-bold">Total</dt>
              <dd className="font-display text-2xl font-extrabold tracking-tight">{formatRupiah(order.total)}</dd>
            </div>
          </dl>

          {order.status === 'pending_payment' ? (
            <Button
              variant="outline"
              className="w-full"
              loading={cancelMutation.isPending}
              onClick={() => cancelMutation.mutate()}
            >
              Batalkan pesanan
            </Button>
          ) : null}
        </aside>
      </div>

      {payOpen ? <PayModal order={order} onClose={() => setPayOpen(false)} /> : null}

      {user && order.user_id !== user.id ? (
        <p className="text-center text-xs text-ink-soft">Pesanan ini bukan milik akun yang sedang masuk.</p>
      ) : null}
    </div>
  )
}
