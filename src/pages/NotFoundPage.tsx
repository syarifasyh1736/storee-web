import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'

export function NotFoundPage() {
  return (
    <div className="container-page flex justify-center py-20">
      <div className="w-full max-w-lg text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-soft">error 404</p>
        <p className="mt-2 font-display text-[120px] leading-none font-extrabold tracking-tighter text-ink sm:text-[160px]">
          4<span className="marker-lime">0</span>4
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight">Halaman ini nggak ada di rak kami</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-soft">
          Mungkin tautannya salah ketik atau produknya sudah tidak dijual. Yuk balik ke etalase dan cari yang lain.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <Link
            to="/"
            className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-ink bg-cobalt px-5 text-sm font-semibold text-cream shadow-hard-sm transition hover:-translate-y-0.5 hover:bg-cobalt-dark"
          >
            <ArrowLeft className="size-4" aria-hidden /> Ke etalase
          </Link>
          <Link
            to="/promo"
            className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-ink bg-cream px-5 text-sm font-semibold shadow-hard-sm transition hover:-translate-y-0.5 hover:bg-butter-soft"
          >
            <Compass className="size-4" aria-hidden /> Lihat promo
          </Link>
        </div>
      </div>
    </div>
  )
}
