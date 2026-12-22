import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { BadgeCheck, MailWarning, ShieldCheck } from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { ButtonLink } from '../components/ui/Button'
import { Spinner } from '../components/ui/States'

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''

  const query = useQuery({
    queryKey: ['verify-email', token],
    queryFn: () => api.get<string>(`/users/_verify_email?token=${encodeURIComponent(token)}`),
    enabled: Boolean(token),
    retry: false,
  })

  useEffect(() => {
    document.title = 'Verifikasi email — Storee'
    return () => {
      document.title = 'Storee — Etalase belanja rapi'
    }
  }, [])

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md rounded-3xl border-[1.5px] border-ink bg-cream p-8 text-center shadow-hard-lg">
        {!token ? (
          <>
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-butter shadow-hard-sm">
              <MailWarning className="size-7" aria-hidden />
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Token verifikasi tidak ada</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Buka tautan verifikasi langsung dari email yang kamu terima. Saat dev, cek Mailpit di{' '}
              <span className="font-mono">localhost:28025</span>.
            </p>
            <ButtonLink to="/" variant="outline" className="mt-6">
              Kembali ke beranda
            </ButtonLink>
          </>
        ) : query.isLoading ? (
          <Spinner label="Memverifikasi email…" className="py-4" />
        ) : query.isError ? (
          <>
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-tangerine-soft shadow-hard-sm">
              <MailWarning className="size-7" aria-hidden />
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Verifikasi gagal</h1>
            <p className="mt-2 text-sm text-ink-soft">{errorMessage(query.error)}</p>
            <p className="mt-2 text-xs text-ink-soft">
              Tautan mungkin sudah kedaluwarsa atau sudah dipakai. Coba minta email verifikasi baru.
            </p>
            <ButtonLink to="/masuk" variant="outline" className="mt-6">
              Ke halaman masuk
            </ButtonLink>
          </>
        ) : (
          <>
            <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border-[1.5px] border-ink bg-lime shadow-hard-sm">
              <BadgeCheck className="size-7" aria-hidden />
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">Email terverifikasi!</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Terima kasih. Akun Storee kamu sudah aktif sepenuhnya — selamat belanja.
            </p>
            <div className="mt-6 flex justify-center gap-2.5">
              <Link
                to="/"
                className="inline-flex h-11 items-center rounded-xl border-[1.5px] border-ink bg-cobalt px-5 text-sm font-semibold text-cream shadow-hard-sm"
              >
                Mulai belanja
              </Link>
            </div>
            <p className="mt-5 flex items-center justify-center gap-1.5 font-mono text-[11px] text-ink-soft">
              <ShieldCheck className="size-3.5" aria-hidden /> email_verified_at terisi
            </p>
          </>
        )}
      </div>
    </div>
  )
}
