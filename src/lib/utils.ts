import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(value: number | null | undefined) {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  return rupiah.format(value)
}

export function formatCompactRupiah(value: number) {
  if (value >= 1_000_000) {
    const jt = value / 1_000_000
    return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')} jt`
  }
  if (value >= 1_000) {
    const rb = value / 1_000
    return `Rp${Number.isInteger(rb) ? rb : rb.toFixed(0)} rb`
  }
  return formatRupiah(value)
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) return '—'
  return dateFormatter.format(date)
}

export function formatDateTime(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 2000) return '—'
  return dateTimeFormatter.format(date)
}

export function timeAgo(value: string | null | undefined) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'baru saja'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes} menit lalu`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} hari lalu`
  return formatDate(value)
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function maskEmail(email: string) {
  const [name, domain] = email.split('@')
  if (!name || !domain) return email
  const visible = name.slice(0, Math.min(2, name.length))
  return `${visible}${'•'.repeat(Math.max(2, name.length - 2))}@${domain}`
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

/** Format sisa waktu countdown; mengembalikan "habis" bila lewat. */
export function countdown(target: string) {
  const diff = new Date(target).getTime() - Date.now()
  if (Number.isNaN(diff) || diff <= 0) return 'habis'
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  if (days > 0) return `${days}h ${pad(hours)}j ${pad(minutes)}m`
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function toDateTimeLocal(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** Ambil URL gambar lokal lewat proxy /image agar tetap jalan di tunnel/HP; URL eksternal dibiarkan. */
export function resolveImageUrl(url: string | null | undefined) {
  if (!url) return ''
  try {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      const parsed = new URL(url)
      if (parsed.pathname.startsWith('/image/')) {
        return `${parsed.pathname}${parsed.search}`
      }
    }
  } catch {
    return url
  }
  return url
}

/** Harga efektif sebuah varian (flash sale menang bila tersedia). */
export function variantPrice(variant: { price: number; flash_sale_price?: number | null; flash_available?: number }) {
  if (variant.flash_sale_price != null && (variant.flash_available ?? 0) > 0) {
    return { current: variant.flash_sale_price, original: variant.price, isFlash: true }
  }
  return { current: variant.price, original: null, isFlash: false }
}

export function productPriceRange(product: {
  price: number | null
  variants?: { price: number; flash_sale_price?: number | null; flash_available?: number }[] | null
}) {
  const variants = product.variants ?? []
  if (variants.length === 0) {
    return { min: product.price ?? 0, max: product.price ?? 0, isFlash: false }
  }
  const prices = variants.map((v) => variantPrice(v).current)
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    isFlash: variants.some((v) => variantPrice(v).isFlash),
  }
}

export function orderStatusMeta(status: string): { label: string; tone: 'warning' | 'info' | 'success' | 'neutral' | 'danger' } {
  switch (status) {
    case 'pending_payment':
      return { label: 'Menunggu pembayaran', tone: 'warning' }
    case 'paid':
      return { label: 'Sudah dibayar', tone: 'info' }
    case 'shipped':
      return { label: 'Sedang dikirim', tone: 'info' }
    case 'completed':
      return { label: 'Selesai', tone: 'success' }
    case 'cancelled':
      return { label: 'Dibatalkan', tone: 'danger' }
    default:
      return { label: status || '—', tone: 'neutral' }
  }
}
