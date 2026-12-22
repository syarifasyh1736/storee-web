import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, ClipboardList, MapPin, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { AddressFormModal } from '../components/account/AddressFormModal'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { cn } from '../lib/utils'
import type { Address } from '../types'

const labelText: Record<string, string> = { home: 'Rumah', office: 'Kantor', other: 'Lainnya' }

export function AddressesPage() {
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Address | null>(null)

  const query = useQuery({
    queryKey: ['addresses'],
    queryFn: ({ signal }) => api.get<Address[]>('/addresses', signal),
    enabled: isAuthenticated,
  })

  const setDefaultMutation = useMutation({
    mutationFn: (id: number) => api.put<Address>(`/addresses/${id}/default`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast({ title: 'Alamat utama diperbarui', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal mengubah alamat utama', description: errorMessage(err), tone: 'error' }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/addresses/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast({ title: 'Alamat dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus alamat', description: errorMessage(err), tone: 'error' }),
  })

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<ClipboardList className="size-6" aria-hidden />}
          title="Masuk untuk mengelola alamat"
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  const addresses = query.data ?? []

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Akun saya</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Alamat pengiriman</h1>
          <p className="mt-1 text-sm text-ink-soft">Simpan beberapa alamat; pilih salah satu saat checkout.</p>
        </div>
        <Button
          onClick={() => {
            setEditing(null)
            setModalOpen(true)
          }}
        >
          <Plus className="size-4" aria-hidden /> Alamat baru
        </Button>
      </div>

      {query.isLoading ? (
        <Spinner label="Memuat alamat…" />
      ) : query.isError ? (
        <ErrorState description={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon={<MapPin className="size-6" aria-hidden />}
          title="Belum ada alamat tersimpan"
          description="Tambahkan alamat supaya bisa checkout dan menghitung pengiriman."
          action={
            <Button
              size="sm"
              onClick={() => {
                setEditing(null)
                setModalOpen(true)
              }}
            >
              <Plus className="size-3.5" aria-hidden /> Tambah alamat
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <article
              key={address.id}
              className={cn(
                'rounded-2xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm',
                address.is_default && 'bg-butter-soft',
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-bold tracking-tight">{address.recipient_name}</p>
                    <Badge tone="neutral">{labelText[address.label] ?? address.label ?? 'Lainnya'}</Badge>
                    {address.is_default ? (
                      <Badge tone="lime">
                        <Check className="size-3" aria-hidden /> Utama
                      </Badge>
                    ) : null}
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-soft">{address.phone}</p>
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                {address.detail}, {address.district}, {address.city}, {address.province} {address.postal_code}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 border-t-[1.5px] border-dashed border-ink/25 pt-3.5">
                {!address.is_default ? (
                  <Button
                    size="sm"
                    variant="outline"
                    loading={setDefaultMutation.isPending && setDefaultMutation.variables === address.id}
                    onClick={() => setDefaultMutation.mutate(address.id)}
                  >
                    <Star className="size-3.5" aria-hidden /> Jadikan utama
                  </Button>
                ) : null}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditing(address)
                    setModalOpen(true)
                  }}
                >
                  <Pencil className="size-3.5" aria-hidden /> Ubah
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-tangerine hover:bg-tangerine-soft"
                  loading={deleteMutation.isPending && deleteMutation.variables === address.id}
                  onClick={() => deleteMutation.mutate(address.id)}
                >
                  <Trash2 className="size-3.5" aria-hidden /> Hapus
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen ? (
        <AddressFormModal
          key={editing?.id ?? 'new'}
          address={editing}
          onClose={() => setModalOpen(false)}
          onSaved={() => setModalOpen(false)}
        />
      ) : null}
    </div>
  )
}
