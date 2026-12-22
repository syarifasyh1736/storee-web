import { Link } from 'react-router-dom'
import { ArrowRight, ImageOff, Star } from 'lucide-react'
import type { Product } from '../../types'
import { cn, formatCompactRupiah, formatRupiah, productPriceRange, resolveImageUrl } from '../../lib/utils'
import { Badge } from '../ui/States'

const tileTones = [
  'bg-butter-soft',
  'bg-cobalt-soft',
  'bg-tangerine-soft',
  'bg-mint',
  'bg-rose',
  'bg-butter',
]

export function ProductTile({ product, index = 0, compact = false }: { product: Product; index?: number; compact?: boolean }) {
  const image = resolveImageUrl(product.images?.[0])
  const range = productPriceRange(product)
  const tone = tileTones[(product.id + index) % tileTones.length]
  const discount =
    range.isFlash && range.max > range.min ? Math.round(((range.max - range.min) / range.max) * 100) : 0

  return (
    <Link
      to={`/produk/${product.id}`}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-ink bg-cream shadow-hard-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-hard',
      )}
    >
      <div className={cn('relative overflow-hidden border-b-[1.5px] border-ink', compact ? 'aspect-[4/3]' : 'aspect-[5/4]', tone)}>
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
            onError={(event) => {
              ;(event.currentTarget as HTMLImageElement).style.display = 'none'
            }}
          />
        ) : (
          <div className="bg-dots flex size-full flex-col items-center justify-center gap-1.5 text-ink/70">
            <ImageOff className="size-7" aria-hidden />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em]">belum ada foto</span>
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {range.isFlash ? (
            <Badge tone="tangerine" className="shadow-hard-sm">
              Flash sale{discount > 0 ? ` · −${discount}%` : ''}
            </Badge>
          ) : null}
          {product.status === 'draft' ? <Badge tone="warning">Draft</Badge> : null}
        </div>

        {/* Panah di pojok foto supaya tidak menimpa badge rating di bawah saat hover. */}
        <span className="pointer-events-none absolute right-2.5 bottom-2.5 flex size-8 translate-y-2 items-center justify-center rounded-full border-[1.5px] border-ink bg-lime opacity-0 shadow-hard-sm transition group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <h3 className="line-clamp-2 font-display text-[15px] leading-snug font-bold tracking-tight text-ink">
          {product.name}
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="font-display text-lg leading-none font-extrabold tracking-tight">
              {range.min === range.max ? formatRupiah(range.min) : `Mulai ${formatCompactRupiah(range.min)}`}
            </p>
            {product.variants && product.variants.length > 0 ? (
              <p className="mt-1 font-mono text-[10px] text-ink-soft">
                {product.variants.length} varian
              </p>
            ) : null}
          </div>

          <span className="flex items-center gap-1 rounded-full border-[1.5px] border-ink/15 bg-paper px-2 py-0.5 font-mono text-[11px] font-medium">
            <Star className="size-3 fill-butter text-ink" aria-hidden />
            {product.review_count > 0 ? product.average_rating.toFixed(1) : 'Baru'}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ProductTileSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border-[1.5px] border-ink/15 bg-cream">
      <div className="aspect-[5/4] animate-pulse bg-ink/8" />
      <div className="space-y-2 p-3.5">
        <div className="h-4 w-4/5 animate-pulse rounded bg-ink/8" />
        <div className="h-4 w-3/5 animate-pulse rounded bg-ink/8" />
        <div className="h-5 w-2/5 animate-pulse rounded bg-ink/8" />
      </div>
    </div>
  )
}
