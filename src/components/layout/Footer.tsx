import { Link } from 'react-router-dom'
import { ArrowUpRight, Code2, ShoppingBag } from 'lucide-react'

// Default relatif: /swagger diproxy Vite ke backend, jadi ikut jalan di localhost maupun link tunnel.
const swaggerUrl = import.meta.env.VITE_SWAGGER_URL || '/swagger/index.html'

export function Footer() {
  return (
    <footer className="mt-24 border-t-[1.5px] border-ink bg-ink text-cream">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Link to="/" className="mb-4 inline-flex items-center gap-2.5">
            <span className="flex size-10 -rotate-3 items-center justify-center rounded-xl border-[1.5px] border-cream bg-lime text-ink">
              <ShoppingBag className="size-5" aria-hidden />
            </span>
            <span className="font-display text-[26px] leading-none font-extrabold tracking-tight">storee</span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-cream/70">
            Etalase belanja rapi untuk produk pilihan: keranjang pintar, voucher, flash sale, dan pelacakan pesanan dalam satu
            tempat.
          </p>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-cream/45">
            Frontend React · Backend Go Storee
          </p>
        </div>

        <div>
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">Belanja</p>
          <ul className="grid gap-2 text-sm text-cream/80">
            <li>
              <Link to="/" className="transition hover:text-lime">Etalase</Link>
            </li>
            <li>
              <Link to="/promo" className="transition hover:text-lime">Promo & flash sale</Link>
            </li>
            <li>
              <Link to="/cart" className="transition hover:text-lime">Keranjang</Link>
            </li>
            <li>
              <Link to="/orders" className="transition hover:text-lime">Pesanan saya</Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-lime">Sumber</p>
          <ul className="grid gap-2 text-sm text-cream/80">
            <li>
              <a href={swaggerUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-lime">
                Dokumentasi API (Swagger) <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </li>
            <li>
              <a
                href="https://github.com/Hidayathamir/storee"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-lime"
              >
                <Code2 className="size-4" aria-hidden /> Backend Storee
              </a>
            </li>
            <li>
              <a
                href="https://github.com/syarifasyh1736/storee-web"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 transition hover:text-lime"
              >
                <Code2 className="size-4" aria-hidden /> Frontend storee-web
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col items-start justify-between gap-2 py-5 text-xs text-cream/50 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Storee. Dibuat untuk belajar alur belanja end-to-end.</p>
          <p className="font-mono">Harga dalam Rupiah · Pembayaran mode simulasi</p>
        </div>
      </div>
    </footer>
  )
}
