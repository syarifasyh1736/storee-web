import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Eye, EyeOff, MailCheck, UserPlus } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'
import type { User } from '../types'

interface FormState {
  name: string
  username: string
  email: string
  password: string
  confirm: string
}

const initial: FormState = { name: '', username: '', email: '', password: '', confirm: '' }

export function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from || '/'
  const { login } = useAuth()
  const { toast } = useToast()
  const [form, setForm] = useState<FormState>(initial)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [registered, setRegistered] = useState(false)

  const set = (key: keyof FormState) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }))

  const validate = () => {
    if (!form.name.trim()) return 'Nama lengkap wajib diisi.'
    if (!/^[a-zA-Z0-9._-]{3,100}$/.test(form.username.trim())) return 'Username 3–100 karakter: huruf, angka, titik, garis bawah, atau strip.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return 'Format email belum benar.'
    if (form.password.length < 12) return 'Kata sandi minimal 12 karakter (syarat backend).'
    if (form.password !== form.confirm) return 'Konfirmasi kata sandi tidak sama.'
    return ''
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    const message = validate()
    if (message) {
      setError(message)
      return
    }
    setLoading(true)
    try {
      await api.post<User>(
        '/users',
        {
          name: form.name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
        },
        { auth: false },
      )
      // Daftar berhasil -> langsung login supaya pengguna tidak perlu ketik ulang.
      try {
        await login(form.username.trim(), form.password)
        toast({ title: 'Akun dibuat & kamu sudah masuk', description: 'Cek email untuk verifikasi bila perlu.', tone: 'success' })
        navigate(redirectTo, { replace: true })
      } catch {
        setRegistered(true)
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (registered) {
    return (
      <div className="container-page flex justify-center py-16">
        <div className="w-full max-w-md rounded-3xl border-[1.5px] border-ink bg-cream p-8 text-center shadow-hard-lg">
          <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-lime shadow-hard-sm">
            <MailCheck className="size-7" aria-hidden />
          </span>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">Akun dibuat!</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Kami mengirim tautan verifikasi ke <span className="font-semibold text-ink">{form.email}</span>. Silakan masuk untuk
            melanjutkan.
          </p>
          <Link
            to="/masuk"
            state={location.state}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-ink bg-cobalt px-5 text-sm font-semibold text-cream shadow-hard-sm"
          >
            Ke halaman masuk <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container-page grid items-start gap-10 py-10 lg:grid-cols-[1fr_1.05fr] lg:py-16">
      <section className="order-2 hidden lg:order-1 lg:block">
        <span className="eyebrow">Akun baru</span>
        <h1 className="mt-3 font-display text-5xl leading-[1.02] font-extrabold tracking-tight text-balance">
          Mulai <span className="marker-tangerine">keranjang pertama</span> kamu hari ini.
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
          Cukup empat kolom. Setelah daftar kamu langsung masuk dan bisa belanja, klaim voucher, sampai lacak paket.
        </p>

        <div className="mt-10 grid max-w-md gap-3">
          {[
            { icon: BadgeCheck, title: 'Kata sandi kuat', text: 'Minimal 12 karakter — syarat keamanan dari backend.' },
            { icon: MailCheck, title: 'Verifikasi email', text: 'Link verifikasi dikirim lewat email (bisa dilihat di Mailpit saat dev).' },
            { icon: UserPlus, title: 'Langsung masuk', text: 'Selesai daftar, sesi otomatis aktif tanpa login ulang.' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 rounded-2xl border-[1.5px] border-ink/15 bg-cream p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink bg-butter-soft">
                <item.icon className="size-4.5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-ink-soft">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="order-1 mx-auto w-full max-w-md lg:order-2">
        <div className="rounded-3xl border-[1.5px] border-ink bg-cream p-6 shadow-hard-lg sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-11 rotate-3 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-lime shadow-hard-sm">
              <UserPlus className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Daftar akun</h2>
              <p className="text-sm text-ink-soft">Gratis, satu menit selesai.</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Nama lengkap" required>
              <Input value={form.name} onChange={set('name')} placeholder="mis. Siti Rahma" autoComplete="name" autoFocus />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Username" required hint="huruf/angka, tanpa spasi">
                <Input
                  value={form.username}
                  onChange={set('username')}
                  placeholder="siti_rahma"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </Field>
              <Field label="Email" required>
                <Input value={form.email} onChange={set('email')} type="email" placeholder="siti@contoh.id" autoComplete="email" />
              </Field>
            </div>

            <Field label="Kata sandi" required hint={`Minimal 12 karakter${form.password ? ` · ${form.password.length} sekarang` : ''}`}>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="minimal 12 karakter"
                  autoComplete="new-password"
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-soft transition hover:bg-ink/5 hover:text-ink"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </button>
              </div>
            </Field>

            <Field label="Ulangi kata sandi" required>
              <Input
                type={showPassword ? 'text' : 'password'}
                value={form.confirm}
                onChange={set('confirm')}
                placeholder="ketik ulang kata sandi"
                autoComplete="new-password"
              />
            </Field>

            {error ? (
              <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              <UserPlus className="size-4" aria-hidden /> Buat akun
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-soft">
            Sudah punya akun?{' '}
            <Link to="/masuk" state={location.state} className="inline-flex items-center gap-1 font-semibold text-cobalt underline decoration-2 underline-offset-4 hover:text-cobalt-dark">
              Masuk di sini <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </p>
        </div>
      </section>
    </div>
  )
}
