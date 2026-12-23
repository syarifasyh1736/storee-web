import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowUpRight,
  Boxes,
  Flame,
  FolderTree,
  ImagePlus,
  LayoutDashboard,
  PackagePlus,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  Truck,
  Zap,
} from 'lucide-react'
import { api, errorMessage } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { flattenCategories } from '../hooks/useCatalog'
import { Button, ButtonLink } from '../components/ui/Button'
import { Badge, EmptyState, ErrorState, Spinner } from '../components/ui/States'
import { Field, Input, Select, Textarea } from '../components/ui/Field'
import { Modal } from '../components/ui/Modal'
import { cn, formatDateTime, formatRupiah, orderStatusMeta, resolveImageUrl, slugify, toDateTimeLocal, variantPrice } from '../lib/utils'
import type {
  Category,
  CursorPage,
  FlashSale,
  Order,
  Product,
  ProductInput,
  ProductVariant,
  Shipment,
  Voucher,
  VoucherInput,
} from '../types'

type Tab = 'produk' | 'kategori' | 'flashsale' | 'voucher' | 'pengiriman'

const tabs: { key: Tab; label: string; icon: typeof Boxes }[] = [
  { key: 'produk', label: 'Produk & varian', icon: Boxes },
  { key: 'kategori', label: 'Kategori', icon: FolderTree },
  { key: 'flashsale', label: 'Flash sale', icon: Flame },
  { key: 'voucher', label: 'Voucher', icon: Tags },
  { key: 'pengiriman', label: 'Pengiriman', icon: Truck },
]

function LoginWall() {
  return (
    <div className="container-page py-14">
      <EmptyState
        icon={<LayoutDashboard className="size-6" aria-hidden />}
        title="Masuk untuk membuka halaman kelola toko"
        description="Di sini kamu bisa menambah produk, kategori, voucher, dan memproses pengiriman."
        action={
          <ButtonLink to="/masuk" variant="dark" size="sm">
            Masuk
          </ButtonLink>
        }
      />
    </div>
  )
}

/* ------------------------------- Produk ------------------------------- */

function ProductFormModal({
  product,
  categories,
  onClose,
}: {
  product: Product | null
  categories: Category[]
  onClose: () => void
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [form, setForm] = useState<ProductInput>(() =>
    product
      ? {
          name: product.name,
          slug: product.slug,
          description: product.description ?? '',
          category_id: product.category_id,
          status: product.status === 'draft' ? 'draft' : 'active',
          images: product.images ?? [],
        }
      : {
          name: '',
          slug: '',
          description: '',
          category_id: categories[0]?.id ?? 0,
          status: 'active',
          images: [],
        },
  )
  const [slugTouched, setSlugTouched] = useState(Boolean(product))
  const [imagesText, setImagesText] = useState((product?.images ?? []).join('\n'))
  const [error, setError] = useState('')

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setForm((current) => ({ ...current, [key]: value }))

  const mutation = useMutation({
    mutationFn: () => {
      const payload: ProductInput = {
        ...form,
        images: imagesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
          .slice(0, 5),
      }
      if (product) return api.put<Product>(`/products/${product.id}`, payload)
      return api.post<Product>('/products', payload)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      toast({ title: product ? 'Produk diperbarui' : 'Produk dibuat', tone: 'success' })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (!form.name.trim() || !form.slug.trim()) {
      setError('Nama dan slug wajib diisi.')
      return
    }
    if (!form.category_id) {
      setError('Pilih kategori dulu (buat kategori bila belum ada).')
      return
    }
    mutation.mutate()
  }

  return (
    <Modal open onClose={onClose} title={product ? 'Ubah produk' : 'Produk baru'} size="lg">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama produk" required>
            <Input
              value={form.name}
              onChange={(event) => {
                const name = event.target.value
                set('name', name)
                if (!slugTouched) set('slug', slugify(name))
              }}
              maxLength={255}
              placeholder="mis. Kopi Susu Gula Aren"
            />
          </Field>
          <Field label="Slug" required hint="huruf kecil, angka, dan strip">
            <Input
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true)
                set('slug', slugify(event.target.value))
              }}
              maxLength={255}
              className="font-mono"
            />
          </Field>
        </div>

        <Field label="Deskripsi">
          <Textarea
            value={form.description}
            onChange={(event) => set('description', event.target.value)}
            maxLength={5000}
            placeholder="Ceritakan keunggulan produk, bahan, ukuran, cara pakai…"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kategori" required>
            <Select value={form.category_id} onChange={(event) => set('category_id', Number(event.target.value))}>
              <option value={0} disabled>
                Pilih kategori…
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Status jual">
            <Select value={form.status} onChange={(event) => set('status', event.target.value as ProductInput['status'])}>
              <option value="active">Aktif — tampil di etalase</option>
              <option value="draft">Draft — sembunyi dari tamu</option>
            </Select>
          </Field>
        </div>

        <Field label="URL gambar" hint="satu URL per baris, maksimal 5, harus http(s)://. Bisa juga upload file setelah produk tersimpan.">
          <Textarea
            value={imagesText}
            onChange={(event) => setImagesText(event.target.value)}
            placeholder={'https://contoh.id/foto-1.jpg\nhttps://contoh.id/foto-2.jpg'}
            className="font-mono text-xs"
          />
        </Field>

        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {product ? 'Simpan perubahan' : 'Buat produk'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function VariantFormModal({
  product,
  onClose,
  variant,
}: {
  product: Product
  onClose: () => void
  variant?: ProductVariant | null
}) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [sku, setSku] = useState(variant?.sku ?? '')
  const [price, setPrice] = useState(variant ? String(variant.price) : '')
  const [stock, setStock] = useState(variant ? String(variant.stock) : '')
  const [optionsText, setOptionsText] = useState((variant?.options ?? []).map((o) => `${o.name}=${o.value}`).join('\n'))
  const [error, setError] = useState('')
  const skuTouched = useRef(Boolean(variant))

  // Opsi hanya tersimpan setelah varian punya ID (backend butuh PUT), jadi
  // varian baru diberi SKU sementara dulu; SKU final diisi setelah ID didapat.
  const makeSku = (base: string, id: number) => {
    const suffix = `-${id}`
    const trimmed = base.slice(0, 100 - suffix.length)
    return `${trimmed}${suffix}`
  }

  const mutation = useMutation({
    mutationFn: async () => {
      const options = optionsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [name, ...rest] = line.split('=')
          return { name: (name ?? '').trim(), value: rest.join('=').trim() }
        })
        .filter((o) => o.name && o.value)
      const payload = {
        sku: sku.trim(),
        price: Number(price) || 0,
        stock: Number(stock) || 0,
        options,
      }
      if (variant) return api.put<ProductVariant>(`/variants/${variant.id}`, payload)
      // Backend belum menyimpan opsi saat create (opsi baru tersimpan lewat update),
      // jadi varian baru dibuat dengan SKU sementara, lalu di-PUT dengan opsi + SKU final.
      const tempSku = `TMP-${Date.now().toString(36).toUpperCase()}`
      const created = await api.post<ProductVariant>(`/products/${product.id}/variants`, { ...payload, sku: tempSku })
      const finalSku = skuTouched.current ? sku.trim() : makeSku(sku.trim(), created.id)
      await api.put<ProductVariant>(`/variants/${created.id}`, { ...payload, sku: finalSku })
      return { ...created, sku: finalSku, options }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      void queryClient.invalidateQueries({ queryKey: ['product', product.id] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      toast({ title: variant ? 'Varian diperbarui' : 'Varian ditambahkan', tone: 'success' })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (variant && !sku.trim()) {
      setError('SKU wajib diisi.')
      return
    }
    if (Number(price) < 0 || Number.isNaN(Number(price))) {
      setError('Harga harus angka 0 atau lebih.')
      return
    }
    mutation.mutate()
  }

  return (
    <Modal open onClose={onClose} title={variant ? 'Ubah varian' : 'Varian baru'} description={product.name}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="SKU" required hint={variant ? undefined : 'boleh kosong — akhiran -ID ditambahkan otomatis'}>
            <Input
              value={sku}
              onChange={(event) => {
                skuTouched.current = true
                setSku(event.target.value.toUpperCase())
              }}
              className="font-mono"
              maxLength={100}
              placeholder="KOPI-250"
            />
          </Field>
          <Field label="Harga (Rp)" required>
            <Input value={price} onChange={(event) => setPrice(event.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="28000" />
          </Field>
          <Field label="Stok" required>
            <Input value={stock} onChange={(event) => setStock(event.target.value.replace(/\D/g, ''))} inputMode="numeric" placeholder="20" />
          </Field>
        </div>
        <Field label="Opsi varian" hint="satu opsi per baris dengan format nama=nilai, mis. Ukuran=250 ml">
          <Textarea
            value={optionsText}
            onChange={(event) => setOptionsText(event.target.value)}
            placeholder={'Ukuran=250 ml\nGula=Normal'}
            className="font-mono text-xs"
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            {variant ? 'Simpan varian' : 'Tambah varian'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function ProductsTab({ categories }: { categories: Category[] }) {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [variantFor, setVariantFor] = useState<Product | null>(null)
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null)
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const query = useQuery({
    queryKey: ['seller-products'],
    queryFn: async ({ signal }) => {
      const page = await api.get<CursorPage<Product>>('/products?limit=100', signal)
      const items = page.items ?? []
      // List produk tidak menyertakan varian/opsi, jadi ambil detail + daftar
      // varian tiap produk supaya jumlah varian, opsi, dan stok di panel akurat.
      const detailed = await Promise.all(
        items.map(async (item) => {
          const [detail, variants] = await Promise.all([
            api.get<Product>(`/products/${item.id}`, signal).catch(() => item),
            api.get<{ items: ProductVariant[] }>(`/products/${item.id}/variants`, signal).catch(() => null),
          ])
          return variants?.items?.length ? { ...detail, variants: variants.items } : detail
        }),
      )
      return { ...page, items: detailed }
    },
  })

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['seller-products'] })
    void queryClient.invalidateQueries({ queryKey: ['product-search'] })
  }

  const deleteProduct = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/products/${id}`),
    onSuccess: () => {
      invalidate()
      toast({ title: 'Produk dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus produk', description: errorMessage(err), tone: 'error' }),
  })

  const deleteVariant = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/variants/${id}`),
    onSuccess: () => {
      invalidate()
      toast({ title: 'Varian dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus varian', description: errorMessage(err), tone: 'error' }),
  })

  const uploadImage = useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => {
      const formData = new FormData()
      formData.append('file', file)
      return api.upload<Product>(`/products/${id}/images`, formData)
    },
    onSuccess: () => {
      invalidate()
      toast({ title: 'Foto produk ter-upload', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Upload gagal', description: errorMessage(err), tone: 'error' }),
  })

  const reindex = useMutation({
    mutationFn: () => api.post<{ indexed: number }>('/products/_reindex'),
    onSuccess: (result) => toast({ title: 'Indeks pencarian diperbarui', description: `${result.indexed} produk terindeks.`, tone: 'success' }),
    onError: (err) => toast({ title: 'Reindex gagal', description: errorMessage(err), tone: 'error' }),
  })

  const products = query.data?.items ?? []
  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {products.length} produk · harga & stok diatur per varian. Tamu hanya melihat produk berstatus aktif.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" loading={reindex.isPending} onClick={() => reindex.mutate()}>
            <RefreshCw className="size-3.5" aria-hidden /> Reindex pencarian
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="size-3.5" aria-hidden /> Produk baru
          </Button>
        </div>
      </div>

      {query.isLoading ? (
        <Spinner label="Memuat produk…" />
      ) : query.isError ? (
        <ErrorState description={errorMessage(query.error)} onRetry={() => void query.refetch()} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Boxes className="size-6" aria-hidden />}
          title="Toko belum punya produk"
          description={
            categories.length === 0
              ? 'Buat minimal satu kategori dulu di tab Kategori, lalu tambahkan produk pertamamu.'
              : 'Tambahkan produk pertama: isi nama, kategori, lalu buat varian dengan harga dan stok.'
          }
          action={
            categories.length > 0 ? (
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="size-3.5" aria-hidden /> Produk baru
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-3">
          {products.map((product) => {
            const expanded = expandedId === product.id
            const variants = product.variants ?? []
            const totalStock = variants.reduce((sum, v) => sum + v.stock, 0)
            return (
              <article key={product.id} className="rounded-2xl border-[1.5px] border-ink bg-cream shadow-hard-sm">
                <div className="flex flex-wrap items-start gap-3 p-4">
                  <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border-[1.5px] border-ink bg-butter-soft">
                    {product.images?.[0] ? (
                      <img
                        src={resolveImageUrl(product.images[0])}
                        alt=""
                        className="size-full object-cover"
                        onError={(event) => {
                          ;(event.currentTarget as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <Boxes className="size-6 text-ink/40" aria-hidden />
                    )}
                  </span>

                  <div className="flex min-w-0 flex-1 basis-[calc(100%-5.5rem)] flex-col gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display text-lg leading-tight font-bold tracking-tight break-words">{product.name}</p>
                        {product.status === 'active' ? <Badge tone="success">Aktif</Badge> : <Badge tone="warning">Draft</Badge>}
                      </div>
                      <p className="mt-1 font-mono text-[11px] leading-relaxed break-all text-ink-soft">
                        #{product.id} · {categoryName.get(product.category_id) ?? `kategori #${product.category_id}`} · slug {product.slug}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {product.price != null ? `Mulai ${formatRupiah(product.price)}` : 'Belum ada varian'} · {variants.length} varian · stok {totalStock}
                      </p>
                    </div>

                    {/* Tombol aksi turun ke baris sendiri di layar sempit supaya judul produk tidak tergencet. */}
                    <div className="flex flex-wrap gap-1.5">
                    <Link
                      to={`/produk/${product.id}`}
                      className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper transition hover:border-ink"
                      aria-label={`Lihat ${product.name}`}
                      title="Lihat di etalase"
                    >
                      <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                    <label
                      className="flex size-9 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper transition hover:border-ink"
                      title="Upload foto (maks 10 MB)"
                      aria-label={`Upload foto untuk ${product.name}`}
                    >
                      <ImagePlus className="size-4" aria-hidden />
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(event) => {
                          const file = event.target.files?.[0]
                          event.target.value = ''
                          if (file) uploadImage.mutate({ id: product.id, file })
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(product)
                        setFormOpen(true)
                      }}
                      className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper transition hover:border-ink"
                      aria-label={`Ubah ${product.name}`}
                      title="Ubah produk"
                    >
                      <Pencil className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct.mutate(product.id)}
                      className="flex size-9 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper text-tangerine transition hover:border-ink hover:bg-tangerine-soft"
                      aria-label={`Hapus ${product.name}`}
                      title="Hapus produk"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t-[1.5px] border-dashed border-ink/20 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : product.id)}
                    className="text-sm font-semibold text-cobalt hover:underline"
                    aria-expanded={expanded}
                  >
                    {expanded ? 'Sembunyikan varian' : `Kelola varian (${variants.length})`}
                  </button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setVariantFor(product)
                      setEditingVariant(null)
                    }}
                  >
                    <PackagePlus className="size-3.5" aria-hidden /> Varian baru
                  </Button>
                </div>

                {expanded ? (
                  <div className="border-t-[1.5px] border-dashed border-ink/20 bg-paper/60 p-4">
                    {variants.length === 0 ? (
                      <p className="text-sm text-ink-soft">Belum ada varian. Produk hanya bisa dibeli setelah punya minimal satu varian.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                          <thead className="font-mono text-[11px] uppercase tracking-wider text-ink-soft">
                            <tr>
                              <th className="pb-2">SKU</th>
                              <th className="pb-2">Opsi</th>
                              <th className="pb-2 text-right">Harga</th>
                              <th className="pb-2 text-right">Stok</th>
                              <th className="pb-2 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-dashed divide-ink/15">
                            {variants.map((variant) => (
                              <tr key={variant.id}>
                                <td className="py-2.5 font-mono text-xs">{variant.sku}</td>
                                <td className="py-2.5 text-xs text-ink-soft">
                                  {variant.options?.length ? variant.options.map((o) => `${o.name}: ${o.value}`).join(' · ') : '—'}
                                </td>
                                <td className="py-2.5 text-right font-semibold">{formatRupiah(variant.price)}</td>
                                <td className="py-2.5 text-right font-mono text-xs">{variant.stock}</td>
                                <td className="py-2.5">
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setVariantFor(product)
                                        setEditingVariant(variant)
                                      }}
                                      className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-ink/15 bg-cream transition hover:border-ink"
                                      aria-label={`Ubah varian ${variant.sku}`}
                                    >
                                      <Pencil className="size-3.5" aria-hidden />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => deleteVariant.mutate(variant.id)}
                                      className="flex size-8 items-center justify-center rounded-lg border-[1.5px] border-ink/15 bg-cream text-tangerine transition hover:border-ink hover:bg-tangerine-soft"
                                      aria-label={`Hapus varian ${variant.sku}`}
                                    >
                                      <Trash2 className="size-3.5" aria-hidden />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : null}
              </article>
            )
          })}
        </div>
      )}

      {formOpen ? (
        <ProductFormModal
          key={editing?.id ?? 'new'}
          product={editing}
          categories={categories}
          onClose={() => setFormOpen(false)}
        />
      ) : null}
      {variantFor ? (
        <VariantFormModal
          key={`${variantFor.id}-${editingVariant?.id ?? 'new'}`}
          product={variantFor}
          variant={editingVariant}
          onClose={() => {
            setVariantFor(null)
            setEditingVariant(null)
          }}
        />
      ) : null}
    </div>
  )
}

/* ------------------------------ Kategori ------------------------------ */

function CategoriesTab({ tree }: { tree: Category[] }) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [parentId, setParentId] = useState('0')
  const [slugTouched, setSlugTouched] = useState(false)
  const [error, setError] = useState('')

  const flat = flattenCategories(tree)

  const createMutation = useMutation({
    mutationFn: () =>
      api.post<Category>('/categories', {
        name: name.trim(),
        slug: slugify(slug),
        parent_id: parentId === '0' ? undefined : Number(parentId),
      }),
    onSuccess: () => {
      setName('')
      setSlug('')
      setSlugTouched(false)
      setParentId('0')
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast({ title: 'Kategori dibuat', tone: 'success' })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/categories/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast({ title: 'Kategori dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus kategori', description: errorMessage(err), tone: 'error' }),
  })

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-3">
        {flat.length === 0 ? (
          <EmptyState
            icon={<FolderTree className="size-6" aria-hidden />}
            title="Belum ada kategori"
            description="Buat kategori pertama di formulir sebelah (mis. Minuman, Pakaian). Kategori bisa punya sub-kategori."
          />
        ) : (
          flat.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ink bg-cream p-3.5 shadow-hard-sm"
              style={{ marginLeft: category.parent_id ? 24 : 0 }}
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {category.parent_id ? <span className="mr-1.5 font-mono text-xs text-ink-soft">↳</span> : null}
                  {category.name}
                </p>
                <p className="font-mono text-[11px] text-ink-soft">
                  #{category.id} · slug {category.slug}
                  {category.parent_id ? ` · induk #${category.parent_id}` : ' · kategori utama'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(category.id)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper text-tangerine transition hover:border-ink hover:bg-tangerine-soft"
                aria-label={`Hapus kategori ${category.name}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))
        )}
      </div>

      <form
        className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          if (!name.trim() || !slug.trim()) {
            setError('Nama dan slug wajib diisi.')
            return
          }
          createMutation.mutate()
        }}
        noValidate
      >
        <h3 className="font-display text-lg font-extrabold tracking-tight">Kategori baru</h3>
        <Field label="Nama" required>
          <Input
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (!slugTouched) setSlug(slugify(event.target.value))
            }}
            placeholder="mis. Minuman"
            maxLength={100}
          />
        </Field>
        <Field label="Slug" required>
          <Input
            value={slug}
            onChange={(event) => {
              setSlugTouched(true)
              setSlug(slugify(event.target.value))
            }}
            className="font-mono"
            placeholder="minuman"
            maxLength={100}
          />
        </Field>
        <Field label="Induk kategori" hint="biarkan 'Tanpa induk' untuk kategori utama">
          <Select value={parentId} onChange={(event) => setParentId(event.target.value)}>
            <option value="0">Tanpa induk</option>
            {flat.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" loading={createMutation.isPending}>
          <Plus className="size-4" aria-hidden /> Buat kategori
        </Button>
      </form>
    </div>
  )
}

/* ------------------------------- Voucher ------------------------------ */

function VouchersTab() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [form, setForm] = useState<VoucherInput>(() => ({
    code: '',
    discount_type: 'amount',
    discount_value: 0,
    min_spend: 0,
    usage_limit: 0,
    expires_at: toDateTimeLocal(new Date(Date.now() + 7 * 86400_000)),
  }))
  const [error, setError] = useState('')

  const query = useQuery({
    queryKey: ['vouchers'],
    queryFn: ({ signal }) => api.get<CursorPage<Voucher>>('/vouchers?limit=100', signal),
  })

  const createMutation = useMutation({
    mutationFn: () =>
      api.post<Voucher>('/vouchers', {
        ...form,
        code: form.code.trim().toUpperCase(),
        discount_value: Number(form.discount_value),
        min_spend: Number(form.min_spend),
        usage_limit: Number(form.usage_limit),
        expires_at: new Date(form.expires_at).toISOString(),
      }),
    onSuccess: () => {
      setForm((current) => ({ ...current, code: '', discount_value: 0, min_spend: 0, usage_limit: 0 }))
      void queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      toast({ title: 'Voucher dibuat', tone: 'success' })
    },
    onError: (err) => setError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/vouchers/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['vouchers'] })
      toast({ title: 'Voucher dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus voucher', description: errorMessage(err), tone: 'error' }),
  })

  const vouchers = query.data?.items ?? []

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-3">
        {query.isLoading ? (
          <Spinner label="Memuat voucher…" />
        ) : vouchers.length === 0 ? (
          <EmptyState
            icon={<Tags className="size-6" aria-hidden />}
            title="Belum ada voucher"
            description="Buat kode potongan di formulir sebelah — pelanggan bisa memakainya di keranjang atau saat checkout."
          />
        ) : (
          vouchers.map((voucher) => (
            <div key={voucher.id} className="flex items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm">
              <div className="min-w-0">
                <p className="font-display text-lg font-extrabold tracking-tight">{voucher.code}</p>
                <p className="font-mono text-[11px] text-ink-soft">
                  {voucher.discount_type === 'percent'
                    ? `${voucher.discount_value}%`
                    : formatRupiah(voucher.discount_value)}{' '}
                  · min {formatRupiah(voucher.min_spend)} · s/d {formatDateTime(voucher.expires_at)} · terpakai {voucher.used_count}
                  {voucher.usage_limit > 0 ? `/${voucher.usage_limit}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteMutation.mutate(voucher.id)}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper text-tangerine transition hover:border-ink hover:bg-tangerine-soft"
                aria-label={`Hapus voucher ${voucher.code}`}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </div>
          ))
        )}
      </div>

      <form
        className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-cream p-5 shadow-hard-sm"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          if (!form.code.trim()) {
            setError('Kode voucher wajib diisi.')
            return
          }
          if (Number(form.discount_value) < 1) {
            setError('Nilai diskon minimal 1.')
            return
          }
          if (form.discount_type === 'percent' && Number(form.discount_value) > 100) {
            setError('Diskon persen tidak boleh lebih dari 100.')
            return
          }
          createMutation.mutate()
        }}
        noValidate
      >
        <h3 className="font-display text-lg font-extrabold tracking-tight">Voucher baru</h3>
        <Field label="Kode" required>
          <Input
            value={form.code}
            onChange={(event) => setForm((c) => ({ ...c, code: event.target.value.toUpperCase() }))}
            className="font-mono uppercase"
            placeholder="HEMAT20RB"
            maxLength={100}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipe diskon" required>
            <Select
              value={form.discount_type}
              onChange={(event) => setForm((c) => ({ ...c, discount_type: event.target.value as VoucherInput['discount_type'] }))}
            >
              <option value="amount">Potongan nominal (Rp)</option>
              <option value="percent">Persen (%)</option>
            </Select>
          </Field>
          <Field label={form.discount_type === 'percent' ? 'Diskon (%)' : 'Diskon (Rp)'} required>
            <Input
              value={form.discount_value || ''}
              onChange={(event) => setForm((c) => ({ ...c, discount_value: Number(event.target.value.replace(/\D/g, '')) }))}
              inputMode="numeric"
              placeholder={form.discount_type === 'percent' ? '10' : '20000'}
            />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Min. belanja (Rp)">
            <Input
              value={form.min_spend || ''}
              onChange={(event) => setForm((c) => ({ ...c, min_spend: Number(event.target.value.replace(/\D/g, '')) }))}
              inputMode="numeric"
              placeholder="0"
            />
          </Field>
          <Field label="Kuota" hint="0 = tanpa batas">
            <Input
              value={form.usage_limit || ''}
              onChange={(event) => setForm((c) => ({ ...c, usage_limit: Number(event.target.value.replace(/\D/g, '')) }))}
              inputMode="numeric"
              placeholder="0"
            />
          </Field>
        </div>
        <Field label="Berlaku sampai" required>
          <Input
            type="datetime-local"
            value={form.expires_at}
            onChange={(event) => setForm((c) => ({ ...c, expires_at: event.target.value }))}
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}
        <Button type="submit" className="w-full" loading={createMutation.isPending}>
          <Plus className="size-4" aria-hidden /> Buat voucher
        </Button>
      </form>
    </div>
  )
}

/* ------------------------------ Pengiriman ----------------------------- */

function ShipOrderModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [courier, setCourier] = useState('JNE')
  const [service, setService] = useState('REG')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [error, setError] = useState('')

  const mutation = useMutation({
    mutationFn: () =>
      api.post<Shipment>(`/orders/${order.id}/shipments`, {
        courier: courier.trim(),
        service: service.trim(),
        tracking_number: trackingNumber.trim(),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['seller-orders'] })
      void queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast({ title: `Pesanan #${order.id} ditandai dikirim`, description: 'Pembeli mendapat notifikasi berisi nomor resi.', tone: 'success' })
      onClose()
    },
    onError: (err) => setError(errorMessage(err)),
  })

  return (
    <Modal open onClose={onClose} title={`Kirim pesanan #${order.id}`} description="Masukkan data kurir dan nomor resi.">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          if (!courier.trim() || !trackingNumber.trim()) {
            setError('Kurir dan nomor resi wajib diisi.')
            return
          }
          mutation.mutate()
        }}
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kurir" required>
            <Input value={courier} onChange={(event) => setCourier(event.target.value)} maxLength={100} placeholder="JNE / J&T / SiCepat" />
          </Field>
          <Field label="Layanan">
            <Input value={service} onChange={(event) => setService(event.target.value)} maxLength={100} placeholder="REG / YES" />
          </Field>
        </div>
        <Field label="Nomor resi" required>
          <Input
            value={trackingNumber}
            onChange={(event) => setTrackingNumber(event.target.value.toUpperCase())}
            className="font-mono"
            placeholder="JNE1234567890"
            maxLength={255}
          />
        </Field>
        {error ? (
          <p role="alert" className="rounded-xl border-[1.5px] border-ink bg-tangerine-soft px-3.5 py-2.5 text-sm font-medium">
            {error}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={mutation.isPending}>
            <Truck className="size-4" aria-hidden /> Tandai dikirim
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function ShipmentsTab() {
  const [shippingOrder, setShippingOrder] = useState<Order | null>(null)
  const query = useQuery({
    queryKey: ['seller-orders'],
    queryFn: ({ signal }) => api.get<{ items: Order[] }>('/orders?limit=50', signal),
  })
  const orders = query.data?.items ?? []
  const queue = orders.filter((order) => order.status === 'paid')
  const inTransit = orders.filter((order) => order.status === 'shipped')

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight">Siap dikirim ({queue.length})</h3>
          <p className="text-sm text-ink-soft">Pesanan yang sudah dibayar. Buat data pengiriman supaya pembeli bisa melacak paket.</p>
        </div>
        {query.isLoading ? (
          <Spinner label="Memuat pesanan…" />
        ) : queue.length === 0 ? (
          <EmptyState
            icon={<Truck className="size-6" aria-hidden />}
            title="Tidak ada pesanan yang menunggu pengiriman"
            description="Pesanan berstatus 'Sudah dibayar' akan muncul di sini."
          />
        ) : (
          <div className="grid gap-3">
            {queue.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/pesanan/${order.id}`} className="font-display text-lg font-extrabold tracking-tight hover:text-cobalt">
                      Pesanan #{order.id}
                    </Link>
                    <Badge tone={orderStatusMeta(order.status).tone}>{orderStatusMeta(order.status).label}</Badge>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
                    {(order.items ?? []).length} item · total {formatRupiah(order.total)} · dibuat {formatDateTime(order.created_at)}
                  </p>
                </div>
                <Button size="sm" onClick={() => setShippingOrder(order)}>
                  <Truck className="size-3.5" aria-hidden /> Kirim
                </Button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight">Dalam pengiriman ({inTransit.length})</h3>
          <p className="text-sm text-ink-soft">Pembeli dapat menekan "Pesanan sudah diterima" untuk menyelesaikan pesanan.</p>
        </div>
        {inTransit.length === 0 ? (
          <p className="rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-cream px-4 py-6 text-center text-sm text-ink-soft">
            Belum ada paket yang sedang dikirim.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {inTransit.map((order) => (
              <Link
                key={order.id}
                to={`/pesanan/${order.id}`}
                className="rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm transition hover:-translate-y-0.5 hover:shadow-hard"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold tracking-tight">Pesanan #{order.id}</span>
                  <Badge tone="info">Dikirim</Badge>
                </div>
                <p className="mt-1 font-mono text-[11px] text-ink-soft">
                  total {formatRupiah(order.total)} · {formatDateTime(order.updated_at)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {shippingOrder ? <ShipOrderModal key={shippingOrder.id} order={shippingOrder} onClose={() => setShippingOrder(null)} /> : null}
    </div>
  )
}

/* ------------------------------ Flash sale ----------------------------- */

function FlashSalesTab() {
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const [productId, setProductId] = useState('')
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [productError, setProductError] = useState('')

  const flashQuery = useQuery({
    queryKey: ['flash-sales'],
    queryFn: ({ signal }) => api.get<CursorPage<FlashSale>>('/flash-sales?limit=50', signal),
  })

  const productQuery = useQuery({
    queryKey: ['seller-flash-product', productId],
    queryFn: async ({ signal }) => {
      const product = await api.get<Product>(`/products/${productId}`, signal)
      const variants = await api
        .get<{ items: ProductVariant[] }>(`/products/${productId}/variants`, signal)
        .catch(() => null)
      return variants?.items?.length ? { ...product, variants: variants.items } : product
    },
    enabled: /^\d+$/.test(productId) && productId.length > 0,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: () => {
      if (!selectedVariant) throw new Error('Pilih varian dulu')
      const now = Date.now()
      return api.post('/flash-sales', {
        name: `Flash sale ${productQuery.data?.name ?? 'produk'} ${new Date(now).toLocaleDateString('id-ID')}`,
        starts_at: new Date(now - 60_000).toISOString(),
        ends_at: new Date(now + 60 * 60_000).toISOString(),
        variants: [
          {
            variant_id: selectedVariant.id,
            flash_price: Math.max(1, Math.floor(selectedVariant.price * 0.8)),
            flash_stock: Math.min(selectedVariant.stock, 5),
          },
        ],
      })
    },
    onSuccess: () => {
      setSelectedVariant(null)
      setProductId('')
      void queryClient.invalidateQueries({ queryKey: ['flash-sales'] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      void queryClient.invalidateQueries({ queryKey: ['seller-products'] })
      toast({ title: 'Flash sale dibuat (1 jam ke depan)', description: 'Harga flash langsung tampil di etalase dan halaman produk.', tone: 'success' })
    },
    onError: (err) => setProductError(errorMessage(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete<unknown>(`/flash-sales/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['flash-sales'] })
      void queryClient.invalidateQueries({ queryKey: ['product-search'] })
      toast({ title: 'Flash sale dihapus', tone: 'success' })
    },
    onError: (err) => toast({ title: 'Gagal menghapus flash sale', description: errorMessage(err), tone: 'error' }),
  })

  const sales = flashQuery.data?.items ?? []

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-3">
        <div>
          <h3 className="font-display text-xl font-extrabold tracking-tight">Flash sale berjalan</h3>
          <p className="text-sm text-ink-soft">Promo harga spesial dengan stok dan waktu terbatas.</p>
        </div>
        {flashQuery.isLoading ? (
          <Spinner label="Memuat flash sale…" />
        ) : flashQuery.isError ? (
          <ErrorState description={errorMessage(flashQuery.error)} onRetry={() => void flashQuery.refetch()} />
        ) : sales.length === 0 ? (
          <EmptyState
            icon={<Flame className="size-6" aria-hidden />}
            title="Belum ada flash sale"
            description="Buat flash sale cepat lewat formulir di samping — diskon 20% berlaku 1 jam ke depan."
          />
        ) : (
          sales.map((sale) => (
            <div key={sale.id} className="rounded-2xl border-[1.5px] border-ink bg-cream p-4 shadow-hard-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg leading-tight font-bold tracking-tight">{sale.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-ink-soft">
                    {formatDateTime(sale.starts_at)} → {formatDateTime(sale.ends_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(sale.id)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-ink/15 bg-paper text-tangerine transition hover:border-ink hover:bg-tangerine-soft"
                  aria-label={`Hapus ${sale.name}`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </div>
              {(sale.variants ?? []).length > 0 ? (
                <ul className="mt-3 space-y-1.5 border-t-[1.5px] border-dashed border-ink/25 pt-3 text-sm">
                  {(sale.variants ?? []).map((variant) => (
                    <li key={variant.id} className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-ink-soft">Varian #{variant.variant_id}</span>
                      <span className="font-semibold">{formatRupiah(variant.flash_price)}</span>
                      <span className="font-mono text-[11px] text-ink-soft">
                        sisa {Math.max(0, variant.flash_stock - variant.flash_used)}/{variant.flash_stock}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))
        )}
      </div>

      <div className="h-fit space-y-4 rounded-3xl border-[1.5px] border-ink bg-butter-soft p-5 shadow-hard-sm">
        <div>
          <h3 className="font-display text-lg font-extrabold tracking-tight">Buat flash sale cepat</h3>
          <p className="mt-1 text-xs leading-snug text-ink-soft">
            Pilih produk, pilih varian, lalu buat promo diskon 20% selama 1 jam. Cocok untuk mencoba alur flash sale.
          </p>
        </div>
        <Field label="ID produk" hint="lihat nomor produk di tab Produk & varian">
          <Input
            value={productId}
            onChange={(event) => {
              setProductId(event.target.value.replace(/\D/g, ''))
              setSelectedVariant(null)
              setProductError('')
            }}
            inputMode="numeric"
            placeholder="mis. 1"
          />
        </Field>

        {productQuery.isFetching ? <p className="text-xs text-ink-soft">Mencari produk…</p> : null}
        {productQuery.isError ? <p className="text-xs font-medium text-tangerine">Produk dengan ID itu tidak ditemukan.</p> : null}

        {productQuery.data ? (
          <div className="space-y-1.5">
            <p className="text-sm font-semibold">{productQuery.data.name}</p>
            {(productQuery.data.variants ?? []).map((variant) => {
              const price = variantPrice(variant)
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-xl border-[1.5px] px-3 py-2 text-left text-sm transition',
                    selectedVariant?.id === variant.id
                      ? 'border-ink bg-cream shadow-hard-sm'
                      : 'border-ink/20 bg-cream/60 hover:border-ink',
                  )}
                >
                  <span className="font-mono text-[11px]">{variant.sku}</span>
                  <span className="font-semibold">{formatRupiah(price.current)}</span>
                  <span className="font-mono text-[11px] text-ink-soft">stok {variant.stock}</span>
                </button>
              )
            })}
          </div>
        ) : null}

        {productError ? <p className="text-xs font-medium text-tangerine">{productError}</p> : null}

        <Button
          className="w-full"
          variant="dark"
          disabled={!selectedVariant || (selectedVariant?.stock ?? 0) <= 0}
          loading={createMutation.isPending}
          onClick={() => createMutation.mutate()}
        >
          <Zap className="size-4" aria-hidden /> Buat flash sale 20%
        </Button>
        {selectedVariant ? (
          <p className="text-xs text-ink-soft">
            Harga flash: <span className="font-semibold text-ink">{formatRupiah(Math.max(1, Math.floor(selectedVariant.price * 0.8)))}</span>{' '}
            (dari {formatRupiah(selectedVariant.price)})
          </p>
        ) : null}
      </div>
    </div>
  )
}

/* -------------------------------- Page -------------------------------- */

export function SellerPage() {
  const { isAuthenticated } = useAuth()
  const [tab, setTab] = useState<Tab>('produk')
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => api.get<Category[]>('/categories', signal),
    enabled: isAuthenticated,
  })
  const flatCategories = useMemo(() => flattenCategories(categoriesQuery.data ?? []), [categoriesQuery.data])

  if (!isAuthenticated) return <LoginWall />

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="mb-8">
        <p className="eyebrow">Panel penjual</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Kelola toko</h1>
        <p className="mt-1 max-w-2xl text-sm text-ink-soft">
          Semua data di sini tersimpan di backend Storee dan langsung terlihat di etalase. Backend tidak memisahkan peran
          penjual/pembeli — siapa pun yang masuk bisa menambah produk.
        </p>
      </div>

      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto border-b-[1.5px] border-ink/15 pb-3" role="tablist" aria-label="Menu kelola toko">
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-xl border-[1.5px] px-4 py-2.5 text-sm font-semibold transition',
              tab === item.key ? 'border-ink bg-ink text-cream shadow-hard-sm' : 'border-ink/15 bg-cream hover:border-ink',
            )}
          >
            <item.icon className="size-4" aria-hidden />
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'produk' ? <ProductsTab categories={flatCategories} /> : null}
      {tab === 'kategori' ? <CategoriesTab tree={Array.isArray(categoriesQuery.data) ? categoriesQuery.data : []} /> : null}
      {tab === 'flashsale' ? <FlashSalesTab /> : null}
      {tab === 'voucher' ? <VouchersTab /> : null}
      {tab === 'pengiriman' ? <ShipmentsTab /> : null}
    </div>
  )
}
