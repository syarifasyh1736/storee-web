import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Bell, BellRing, CheckCheck, Package, ReceiptText, Tag } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useNotifications } from '../hooks/useCatalog'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { cn, timeAgo } from '../lib/utils'

function iconFor(type: string) {
  if (type.includes('order')) return ReceiptText
  if (type.includes('ship')) return Package
  if (type.includes('promo') || type.includes('voucher')) return Tag
  return Bell
}

export function NotificationsPage() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const query = useNotifications(50)

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['notifications'] })
    void queryClient.invalidateQueries({ queryKey: ['notifications-unread'] })
  }

  const readMutation = useMutation({
    mutationFn: (id: number) => api.put<unknown>(`/notifications/${id}/read`),
    onSuccess: invalidate,
    onError: (err) => toast({ title: 'Gagal menandai notifikasi', description: errorMessage(err), tone: 'error' }),
  })

  const readAllMutation = useMutation({
    mutationFn: () => api.put<unknown>('/notifications/read-all'),
    onSuccess: () => {
      invalidate()
      toast({ title: 'Semua notifikasi ditandai sudah dibaca', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menandai semua', description: errorMessage(err), tone: 'error' }),
  })

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<Bell className="size-6" aria-hidden />}
          title="Masuk untuk melihat notifikasi"
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  const data = query.data
  const items = data?.items ?? []
  const unread = data?.unread_count ?? 0

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Akun saya</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Notifikasi</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {unread > 0 ? `${unread} notifikasi belum dibaca` : 'Semua notifikasi sudah dibaca'}
          </p>
        </div>
        <Button variant="outline" disabled={unread === 0} loading={readAllMutation.isPending} onClick={() => readAllMutation.mutate()}>
          <CheckCheck className="size-4" aria-hidden /> Tandai semua dibaca
        </Button>
      </div>

      {query.isLoading ? (
        <Spinner label="Memuat notifikasi…" />
      ) : query.isError ? (
        <ErrorState description={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BellRing className="size-6" aria-hidden />}
          title="Belum ada notifikasi"
          description="Kabar tentang pesanan dan pengiriman akan muncul di sini."
        />
      ) : (
        <div className="grid gap-2.5">
          {items.map((notification) => {
            const Icon = iconFor(notification.type)
            const isUnread = !notification.read_at
            return (
              <article
                key={notification.id}
                className={cn(
                  'flex items-start gap-3.5 rounded-2xl border-[1.5px] border-ink p-4 transition',
                  isUnread ? 'bg-cream shadow-hard-sm' : 'bg-paper/60 border-ink/20',
                )}
              >
                <span
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink',
                    isUnread ? 'bg-butter' : 'bg-cream',
                  )}
                >
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{notification.title || notification.type}</p>
                    {isUnread ? <Badge tone="tangerine">Baru</Badge> : null}
                    <span className="font-mono text-[11px] text-ink-soft">{timeAgo(notification.created_at)}</span>
                  </div>
                  {notification.message ? <p className="mt-1 text-sm leading-relaxed text-ink-soft">{notification.message}</p> : null}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {notification.order_id ? (
                      <Link to={`/pesanan/${notification.order_id}`} className="text-xs font-semibold text-cobalt underline underline-offset-4">
                        Lihat pesanan #{notification.order_id}
                      </Link>
                    ) : null}
                    {isUnread ? (
                      <button
                        type="button"
                        onClick={() => readMutation.mutate(notification.id)}
                        className="text-xs font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
                      >
                        Tandai sudah dibaca
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
