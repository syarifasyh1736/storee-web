import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  BadgeCheck,
  Bell,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  MailCheck,
  ReceiptText,
  Save,
  ShieldAlert,
  UserRound,
} from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Button, ButtonLink } from '../components/ui/Button'
import { EmptyState } from '../components/ui/States'
import { Field, Input, Textarea } from '../components/ui/Field'
import { formatDate, maskEmail } from '../lib/utils'
import { UserAvatar } from '../components/ui/Avatar'
import type { User } from '../types'

const shoppingLinks = [
  { to: '/orders', label: 'Pesanan saya', text: 'Lacak status, bayar, atau konfirmasi pesanan.', icon: ReceiptText },
  { to: '/akun/alamat', label: 'Alamat pengiriman', text: 'Kelola alamat rumah, kantor, dan lainnya.', icon: ClipboardList },
  { to: '/wishlist', label: 'Wishlist', text: 'Produk yang kamu simpan untuk nanti.', icon: Heart },
  { to: '/notifikasi', label: 'Notifikasi', text: 'Update status pesanan dan promo.', icon: Bell },
]

const sellerLinks = [
  { to: '/seller', label: 'Kelola toko', text: 'Produk, kategori, flash sale, voucher, pengiriman.', icon: LayoutDashboard },
]

export function AccountPage() {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated || !user) {
    return (
      <div className="container-page py-14">
        <EmptyState
          icon={<UserRound className="size-6" aria-hidden />}
          title="Masuk untuk membuka halaman akun"
          description="Profil, alamat, wishlist, dan notifikasi tersimpan di akunmu."
          action={
            <ButtonLink to="/masuk" variant="dark" size="sm">
              Masuk
            </ButtonLink>
          }
        />
      </div>
    )
  }

  // Key membuat form ikut tersegarkan saat data user berubah setelah simpan.
  return <AccountContent key={`${user.id}-${user.updated_at}`} user={user} />
}

function AccountContent({ user }: { user: User }) {
  const { logout, refreshUser } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [name, setName] = useState(user.name || '')
  const [bio, setBio] = useState(user.bio || '')
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')

  const profileMutation = useMutation({
    mutationFn: () =>
      api.patch<User>('/users/_current', {
        name: name.trim(),
        bio,
        avatar_url: avatarUrl.trim(),
      }),
    onSuccess: () => {
      void refreshUser()
      void queryClient.invalidateQueries({ queryKey: ['me'] })
      toast({ title: 'Profil disimpan', tone: 'success' })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const passwordMutation = useMutation({
    mutationFn: () =>
      api.patch<User>('/users/_current', {
        password: newPassword,
        current_password: currentPassword,
      }),
    onSuccess: () => {
      setCurrentPassword('')
      setNewPassword('')
      toast({ title: 'Kata sandi diperbarui', description: 'Gunakan kata sandi baru saat masuk berikutnya.', tone: 'success' })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Akun saya</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Halo, {user.name?.split(' ')[0] || user.username}!</h1>
          <p className="mt-1 font-mono text-[11px] text-ink-soft">
            @{user.username} · bergabung {formatDate(user.created_at)}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            logout()
            navigate('/')
          }}
        >
          <LogOut className="size-4" aria-hidden /> Keluar
        </Button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="space-y-4">
          <div className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm">
            <div className="flex items-center gap-3.5">
              <UserAvatar
                name={user.name}
                username={user.username}
                url={user.avatar_url}
                className="size-16 shrink-0 rounded-2xl"
                fallbackClassName="bg-lime font-display text-2xl font-extrabold shadow-hard-sm"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-xl font-extrabold tracking-tight">{user.name || user.username}</p>
                <p className="truncate text-sm text-ink-soft">@{user.username}</p>
              </div>
            </div>

            <dl className="mt-4 space-y-2 border-t-[1.5px] border-dashed border-ink/25 pt-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-soft">Email</dt>
                <dd className="truncate font-medium" title={user.email}>
                  {maskEmail(user.email)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-ink-soft">Status email</dt>
                <dd>
                  {user.email_verified_at ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-mint px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase">
                      <BadgeCheck className="size-3" aria-hidden /> terverifikasi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-ink bg-butter px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase">
                      <ShieldAlert className="size-3" aria-hidden /> belum
                    </span>
                  )}
                </dd>
              </div>
              {user.bio ? (
                <div className="pt-1">
                  <dt className="text-ink-soft">Bio</dt>
                  <dd className="mt-0.5 leading-snug">{user.bio}</dd>
                </div>
              ) : null}
            </dl>

            {!user.email_verified_at ? (
              <p className="mt-4 flex items-start gap-2 rounded-xl border-[1.5px] border-ink/15 bg-butter-soft p-3 text-xs leading-snug">
                <MailCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                Link verifikasi dikirim ke email saat daftar. Saat dev, buka Mailpit di <span className="font-mono">localhost:28025</span>.
              </p>
            ) : null}
          </div>

          <nav className="grid gap-2" aria-label="Menu belanja">
            <p className="eyebrow mt-1 px-1">Belanja</p>
            {shoppingLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-start gap-3 rounded-2xl border-[1.5px] border-ink/15 bg-cream p-4 transition hover:border-ink hover:bg-butter-soft"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-paper">
                  <item.icon className="size-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-xs leading-snug text-ink-soft">{item.text}</span>
                </span>
              </Link>
            ))}
          </nav>

          <nav className="grid gap-2" aria-label="Menu penjual">
            <p className="eyebrow mt-1 px-1">Penjual</p>
            {sellerLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-start gap-3 rounded-2xl border-[1.5px] border-dashed border-ink/30 bg-paper p-4 transition hover:border-ink hover:bg-butter-soft"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-butter-soft">
                  <item.icon className="size-4.5" aria-hidden />
                </span>
                <span>
                  <span className="block font-semibold">{item.label}</span>
                  <span className="block text-xs leading-snug text-ink-soft">{item.text}</span>
                </span>
              </Link>
            ))}
          </nav>
        </aside>

        <div className="space-y-6">
          <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
            <h2 className="font-display text-xl font-extrabold tracking-tight">Profil</h2>
            <p className="mt-1 text-sm text-ink-soft">Info ini tampil saat orang lain melihat profil penjualmu.</p>

            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                setError('')
                if (!name.trim()) {
                  setError('Nama tidak boleh kosong.')
                  return
                }
                profileMutation.mutate()
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nama lengkap" required>
                  <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} />
                </Field>
                <Field label="URL avatar" hint="opsional, harus http(s)://">
                  <Input
                    value={avatarUrl}
                    onChange={(event) => setAvatarUrl(event.target.value)}
                    placeholder="https://…"
                    inputMode="url"
                  />
                </Field>
              </div>
              <Field label="Bio" hint={`${bio.length}/150 karakter`}>
                <Textarea value={bio} onChange={(event) => setBio(event.target.value.slice(0, 150))} placeholder="Ceritakan sedikit tentang kamu atau tokomu." />
              </Field>

              {error ? (
                <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
                  {error}
                </p>
              ) : null}

              <Button type="submit" loading={profileMutation.isPending}>
                <Save className="size-4" aria-hidden /> Simpan profil
              </Button>
            </form>
          </section>

          <section className="rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
            <h2 className="font-display text-xl font-extrabold tracking-tight">Ganti kata sandi</h2>
            <p className="mt-1 text-sm text-ink-soft">Minimal 12 karakter. Kamu tetap masuk setelah mengganti sandi.</p>
            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault()
                setError('')
                if (newPassword.length < 12) {
                  setError('Kata sandi baru minimal 12 karakter.')
                  return
                }
                passwordMutation.mutate()
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Kata sandi sekarang">
                  <Input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                  />
                </Field>
                <Field label="Kata sandi baru" required>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="minimal 12 karakter"
                  />
                </Field>
              </div>
              <Button type="submit" variant="outline" loading={passwordMutation.isPending}>
                Perbarui kata sandi
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  )
}
