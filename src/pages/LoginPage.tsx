import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, KeyRound, LogIn, ShieldCheck, Sparkles, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { errorMessage } from '../lib/api'
import { Button } from '../components/ui/Button'
import { Field, Input } from '../components/ui/Field'

export function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  // Halaman yang dilindungi (mis. tombol "Beli sekarang" di detail produk) mengirim tujuan lewat state.from.
  const redirectTo = (location.state as { from?: string } | null)?.from || '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const demoUser = import.meta.env.VITE_DEMO_USERNAME as string | undefined
  const demoPass = import.meta.env.VITE_DEMO_PASSWORD as string | undefined

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Isi username dan kata sandi.')
      return
    }
    setLoading(true)
    try {
      const user = await login(username.trim(), password)
      toast({ title: `Selamat datang, ${user.name || user.username}!`, tone: 'success' })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container-page grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-16">
      <section className="relative hidden lg:block">
        <span className="eyebrow">Masuk ke Storee</span>
        <h1 className="mt-3 font-display text-5xl leading-[1.02] font-extrabold tracking-tight text-balance xl:text-6xl">
          Keranjang kamu <span className="marker-lime">masih nunggu</span> di sini.
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">
          Masuk untuk lanjut belanja, lihat riwayat pesanan, klaim voucher, dan pantau notifikasi pengiriman.
        </p>

        <div className="relative mt-10 max-w-md">
          <div className="pointer-ticket rounded-2xl border-[1.5px] border-ink bg-cream p-5 shadow-hard">
            <div className="flex items-center justify-between border-b-[1.5px] border-dashed border-ink/30 pb-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-soft">tiket belanja</span>
              <Sparkles className="size-4 text-tangerine" aria-hidden />
            </div>
            <ul className="mt-3 grid gap-2.5 text-sm">
              <li className="flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-cobalt" aria-hidden /> Simpan keranjang & wishlist
              </li>
              <li className="flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-tangerine" aria-hidden /> Bayar pesanan dengan mode simulasi
              </li>
              <li className="flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-lime" aria-hidden /> Dapat notifikasi saat paket dikirim
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-md">
        <div className="rounded-3xl border-[1.5px] border-ink bg-cream p-6 shadow-hard-lg sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex size-11 -rotate-3 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-cobalt-soft shadow-hard-sm">
              <LogIn className="size-5" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-2xl font-extrabold tracking-tight">Masuk</h2>
              <p className="text-sm text-ink-soft">Pakai akun Storee kamu.</p>
            </div>
          </div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Username" required>
              <Input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="mis. alice"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
              />
            </Field>

            <Field label="Kata sandi" required>
              <div className="relative">
                <Input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Kata sandi kamu"
                  autoComplete="current-password"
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

            {error ? (
              <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" className="w-full" loading={loading}>
              <KeyRound className="size-4" aria-hidden /> Masuk
            </Button>
          </form>

          {demoUser && demoPass ? (
            <button
              type="button"
              onClick={() => {
                setUsername(demoUser)
                setPassword(demoPass)
              }}
              className="mt-3 w-full rounded-xl border-[1.5px] border-dashed border-ink/30 px-3 py-2 text-xs font-medium text-ink-soft transition hover:border-ink hover:bg-butter-soft"
            >
              Isi akun demo ({demoUser})
            </button>
          ) : null}

          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-sm text-ink-soft">
            Belum punya akun?{' '}
            <Link to="/daftar" state={location.state} className="inline-flex items-center gap-1 font-semibold text-cobalt underline decoration-2 underline-offset-4 hover:text-cobalt-dark">
              Daftar gratis <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </p>
        </div>

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center font-mono text-[11px] text-ink-soft">
          <ShieldCheck className="size-3.5" aria-hidden /> Sesi disimpan di perangkat ini · token Bearer
        </p>
        <p className="mt-1 text-center text-xs text-ink-soft">
          Cuma mau lihat-lihat?{' '}
          <Link to="/" className="font-semibold underline underline-offset-2 hover:text-ink">
            <UserPlus className="mr-1 inline size-3.5" aria-hidden />
            Masuk sebagai tamu
          </Link>
        </p>
      </section>
    </div>
  )
}
