import { useState } from 'react'
import { Minus, Plus, ShoppingBag, Zap } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api, errorMessage } from '../../lib/api'
import { formatRupiah, resolveImageUrl, variantPrice } from '../../lib/utils'
import type { Product, ProductVariant } from '../../types'
import { Button } from '../ui/Button'
import { Badge } from '../ui/States'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

function StepLabel({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <p className="mb-2 flex items-center gap-2 text-[13px] font-semibold text-ink">
      <span className="flex size-5 items-center justify-center rounded-full border-[1.5px] border-ink bg-lime font-mono text-[10px] font-bold">
        {n}
      </span>
      {children}
    </p>
  )
}

export function VariantPicker({ product }: { product: Product }) {
  const variants = product.variants ?? []
  const [selectedId, setSelectedId] = useState<number | null>(variants[0]?.id ?? null)
  const [quantity, setQuantity] = useState(1)
  const { isAuthenticated } = useAuth()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const selected: ProductVariant | undefined = variants.find((v) => v.id === selectedId) ?? variants[0]
  const price = selected ? variantPrice(selected) : null
  const maxStock = selected ? selected.stock : 0
  const productImage = resolveImageUrl(product.images?.[0])

  const addMutation = useMutation({
    mutationFn: (payload: { variant_id: number; quantity: number }) => api.post('/cart/items', payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (error) => {
      toast({ title: 'Gagal menambah ke keranjang', description: errorMessage(error), tone: 'error' })
    },
  })

  const handleAdd = (buyNow = false) => {
    if (!selected) return
    if (!isAuthenticated) {
      toast({ title: 'Masuk dulu untuk belanja', description: 'Setelah masuk kamu dikembalikan ke halaman produk ini.', tone: 'info' })
      navigate('/masuk', { state: { from: `/produk/${product.id}` } })
      return
    }
    addMutation.mutate(
      { variant_id: selected.id, quantity },
      {
        onSuccess: () => {
          if (buyNow) {
            navigate('/checkout')
          } else {
            toast({ title: 'Masuk keranjang', description: `${quantity}× ${product.name} tersimpan di keranjang.`, tone: 'success' })
          }
        },
      },
    )
  }

  if (variants.length === 0) {
    return (
      <div className="rounded-2xl border-[1.5px] border-dashed border-ink/30 bg-cream p-4 text-sm text-ink-soft">
        Produk ini belum punya varian yang dijual. Cek lagi nanti, ya.
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm sm:p-5">
      <div>
        <StepLabel n={1}>Pilih varian</StepLabel>
        <div className="grid gap-2 sm:grid-cols-2">
          {variants.map((variant) => {
            const vp = variantPrice(variant)
            const active = variant.id === selected?.id
            const soldOut = variant.stock <= 0
            return (
              <button
                key={variant.id}
                type="button"
                disabled={soldOut}
                aria-pressed={active}
                onClick={() => {
                  setSelectedId(variant.id)
                  setQuantity(1)
                }}
                className={`flex items-center gap-3 rounded-xl border-[1.5px] p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-45 ${
                  active ? 'border-ink bg-butter-soft shadow-hard-sm' : 'border-ink/20 bg-paper hover:border-ink'
                }`}
              >
                <span className="size-14 shrink-0 overflow-hidden rounded-lg border-[1.5px] border-ink/20 bg-cream">
                  {productImage ? (
                    <img src={productImage} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center font-display text-lg font-extrabold text-ink/30">
                      {product.name.slice(0, 1)}
                    </span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[11px] font-medium text-ink-soft">{variant.sku}</span>
                    {vp.isFlash ? (
                      <Badge tone="tangerine">
                        <Zap className="size-3" aria-hidden /> Flash
                      </Badge>
                    ) : soldOut ? (
                      <Badge tone="danger">Habis</Badge>
                    ) : null}
                  </span>
                  {variant.options && variant.options.length > 0 ? (
                    <span className="mt-0.5 block text-sm leading-snug font-semibold">
                      {variant.options.map((o) => `${o.name}: ${o.value}`).join(' · ')}
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-sm font-semibold">Varian standar</span>
                  )}
                  <span className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="font-display font-bold">{formatRupiah(vp.current)}</span>
                    {vp.original ? (
                      <span className="font-mono text-[11px] text-ink-soft line-through">{formatRupiah(vp.original)}</span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block font-mono text-[11px] text-ink-soft">Stok {variant.stock}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {selected && price ? (
        <div className="space-y-4 border-t-[1.5px] border-dashed border-ink/25 pt-4">
          <div>
            <StepLabel n={2}>Atur jumlah</StepLabel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Kurangi jumlah"
                  className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-paper transition hover:bg-butter-soft disabled:opacity-40"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <span className="w-9 text-center font-mono text-sm font-bold" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock || 1, q + 1))}
                  disabled={quantity >= maxStock}
                  aria-label="Tambah jumlah"
                  className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink bg-paper transition hover:bg-butter-soft disabled:opacity-40"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
                <span className="ml-1 font-mono text-[11px] text-ink-soft">maks. {maxStock}</span>
              </div>
              <div className="text-right">
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-soft">Subtotal</p>
                <p className="font-display text-2xl leading-none font-extrabold tracking-tight">
                  {formatRupiah(price.current * quantity)}
                </p>
                {price.original ? (
                  <p className="font-mono text-[11px] text-ink-soft line-through">{formatRupiah(price.original * quantity)}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div>
            <StepLabel n={3}>{isAuthenticated ? 'Masukkan keranjang atau langsung checkout' : 'Masuk untuk membeli'}</StepLabel>
            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => handleAdd(false)}
                loading={addMutation.isPending}
                disabled={maxStock <= 0}
              >
                <ShoppingBag className="size-4" aria-hidden /> + Keranjang
              </Button>
              <Button variant="accent" size="lg" onClick={() => handleAdd(true)} disabled={maxStock <= 0 || addMutation.isPending}>
                Beli sekarang
              </Button>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-ink-soft">
              {isAuthenticated
                ? '"+ Keranjang" menyimpan pilihanmu untuk checkout nanti. "Beli sekarang" langsung lanjut ke halaman checkout.'
                : 'Kamu akan dikembalikan ke halaman produk ini setelah masuk.'}
            </p>
            {maxStock <= 0 ? <p className="mt-2 text-xs font-medium text-tangerine">Stok varian ini sedang habis.</p> : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}
