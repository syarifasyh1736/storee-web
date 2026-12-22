// Seed data demo untuk frontend Storee lewat API backend (bukan langsung ke DB).
// Jalankan: node scripts/seed-demo.mjs
// Prasyarat: backend jalan di http://localhost:23001 (atau set API_URL).

const API = (process.env.API_URL || 'http://localhost:23001/api').replace(/\/$/, '')
const USERNAME = process.env.DEMO_USERNAME || 'storee_demo'
const PASSWORD = process.env.DEMO_PASSWORD || 'storee12345678'
const EMAIL = process.env.DEMO_EMAIL || 'demo@storee.local'

let token = ''

async function call(method, path, body, { auth = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (auth && token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const res = await fetch(`${API}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = text
  }
  if (!res.ok) {
    const msg = json?.error_message || json?.error_detail || `HTTP ${res.status}`
    const err = new Error(`${method} ${path} -> ${msg}`)
    err.status = res.status
    throw err
  }
  return json?.data ?? json
}

const img = (id) => `https://images.unsplash.com/photo-${id}?w=900&q=80&auto=format&fit=crop`

const products = [
  {
    name: 'Kopi Susu Gula Aren',
    slug: 'kopi-susu-gula-aren',
    category: 'Minuman',
    description:
      'Espresso house blend 100% arabika Gayo bertemu susu segar dan gula aren organik. Rasanya pekat, manisnya pas, dan enak diseduh dingin maupun panas. Disangrai mingguan supaya aroma karamelnya tetap segar.',
    images: [img('1541167760496-1628856ab772')],
    variants: [
      { sku: 'KOPI-250', price: 28000, stock: 40, options: [{ name: 'Ukuran', value: '250 ml' }, { name: 'Gula', value: 'Normal' }] },
      { sku: 'KOPI-500', price: 52000, stock: 25, options: [{ name: 'Ukuran', value: '500 ml' }, { name: 'Gula', value: 'Less sugar' }] },
    ],
  },
  {
    name: 'Tumbler Stainless 500 ml',
    slug: 'tumbler-stainless-500ml',
    category: 'Rumah Tangga',
    description:
      'Tumbler dinding ganda 304 stainless steel yang menjaga minuman panas 8 jam dan dingin 12 jam. Tutup ulir anti bocor dengan silikon food grade, muat di cup holder mobil dan kantong tas.',
    images: [img('1602143407151-7111542de6e8')],
    variants: [
      { sku: 'TMBR-SAGE', price: 129000, stock: 18, options: [{ name: 'Warna', value: 'Sage Green' }] },
      { sku: 'TMBR-CREAM', price: 129000, stock: 12, options: [{ name: 'Warna', value: 'Cream' }] },
    ],
  },
  {
    name: 'Tote Bag Kanvas Tebal',
    slug: 'tote-bag-kanvas-tebal',
    category: 'Fashion',
    description:
      'Tas jinjing kanvas 14 oz dengan jahitan rantai dan kantong dalam untuk laptop 14 inci. Bahan tebal namun lembut, cocok untuk kuliah, kerja, atau belanja harian.',
    images: [img('1590874103328-eac38a683ce7')],
    variants: [
      { sku: 'TOTE-NAT', price: 89000, stock: 30, options: [{ name: 'Warna', value: 'Natural' }] },
      { sku: 'TOTE-BLK', price: 89000, stock: 15, options: [{ name: 'Warna', value: 'Hitam' }] },
    ],
  },
  {
    name: 'Headphone Wireless Over-Ear',
    slug: 'headphone-wireless-over-ear',
    category: 'Elektronik',
    description:
      'Headphone over-ear dengan driver 40 mm, active noise cancelling, dan baterai tahan 38 jam. Earpad memory foam empuk, bisa dilipat, dan tersambung ke dua perangkat sekaligus.',
    images: [img('1505740420928-5e560c06d30e')],
    variants: [
      { sku: 'HP-BLK', price: 749000, stock: 9, options: [{ name: 'Warna', value: 'Midnight Black' }] },
      { sku: 'HP-SLV', price: 749000, stock: 6, options: [{ name: 'Warna', value: 'Silver' }] },
    ],
  },
  {
    name: 'Lilin Aromaterapi Lavender',
    slug: 'lilin-aromaterapi-lavender',
    category: 'Rumah Tangga',
    description:
      'Lilin soy wax murni dengan minyak esensial lavender Perancis. Waktu bakar ±40 jam, sumbu katun bebas timbal, wangi lembut yang membantu rileks sebelum tidur.',
    images: [img('1603006905003-be475563bc59')],
    variants: [
      { sku: 'CANDLE-100', price: 65000, stock: 22, options: [{ name: 'Ukuran', value: '100 g' }] },
      { sku: 'CANDLE-200', price: 110000, stock: 10, options: [{ name: 'Ukuran', value: '200 g' }] },
    ],
  },
  {
    name: 'Keyboard Mekanik 65%',
    slug: 'keyboard-mekanik-65',
    category: 'Elektronik',
    description:
      'Keyboard mekanik 65% hot-swappable dengan switch linear pre-lubed, gasket mount, dan koneksi triple mode (USB-C, Bluetooth, 2.4G). Bodi aluminium, PBT keycap tahan minyak.',
    images: [img('1587829741301-dc798b83add3')],
    variants: [
      { sku: 'KB-RED', price: 899000, stock: 7, options: [{ name: 'Switch', value: 'Linear Red' }] },
      { sku: 'KB-BRN', price: 899000, stock: 5, options: [{ name: 'Switch', value: 'Tactile Brown' }] },
    ],
  },
  {
    name: 'Sneakers Kanvas Harian',
    slug: 'sneakers-kanvas-harian',
    category: 'Fashion',
    description:
      'Sepatu kanvas ringan dengan sol karet vulkanisir yang lentur dan insole busa antibakteri. Desain klasik yang gampang dipadukan dengan outfit apa pun.',
    images: [img('1542291026-7eec264c27ff')],
    variants: [
      { sku: 'SHOE-40', price: 329000, stock: 11, options: [{ name: 'Ukuran', value: '40' }] },
      { sku: 'SHOE-42', price: 329000, stock: 8, options: [{ name: 'Ukuran', value: '42' }] },
    ],
  },
  {
    name: 'Sabun Wajah Gentle Cleanser',
    slug: 'sabun-wajah-gentle-cleanser',
    category: 'Kecantikan',
    description:
      'Pembersih wajah pH 5.5 dengan ceramide dan centella asiatica. Mengangkat kotoran tanpa membuat kulit kering atau ketarik, aman untuk kulit sensitif.',
    images: [img('1556228720-195a672e8a03')],
    variants: [
      { sku: 'CLEANSER-100', price: 79000, stock: 35, options: [{ name: 'Ukuran', value: '100 ml' }] },
    ],
  },
  {
    name: 'Jam Tangan Minimalis',
    slug: 'jam-tangan-minimalis',
    category: 'Fashion',
    description:
      'Jam tangan dengan case stainless 36 mm, kaca sapphire, dan tali kulit asli yang nyaman dipakai seharian. Tahan air 5 ATM untuk aktivitas harian.',
    images: [img('1523275335684-37898b6baf30')],
    variants: [
      { sku: 'WATCH-BRN', price: 549000, stock: 6, options: [{ name: 'Tali', value: 'Kulit Cokelat' }] },
      { sku: 'WATCH-BLK', price: 549000, stock: 4, options: [{ name: 'Tali', value: 'Kulit Hitam' }] },
    ],
  },
]

async function ensureLogin() {
  try {
    const res = await call('POST', '/users/_login', { username: USERNAME, password: PASSWORD }, { auth: false })
    token = res.token
    return
  } catch (err) {
    if (err.status !== 401 && err.status !== 404 && err.status !== 400) throw err
  }
  try {
    await call(
      'POST',
      '/users',
      { username: USERNAME, password: PASSWORD, name: 'Storee Demo', email: EMAIL },
      { auth: false },
    )
  } catch (err) {
    if (err.status !== 409 && err.status !== 400) throw err
  }
  const res = await call('POST', '/users/_login', { username: USERNAME, password: PASSWORD }, { auth: false })
  token = res.token
}

async function main() {
  console.log(`API: ${API}`)
  await ensureLogin()
  console.log(`Masuk sebagai ${USERNAME}`)

  // 1. Kategori
  const roots = [
    { name: 'Elektronik', slug: 'elektronik' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Rumah Tangga', slug: 'rumah-tangga' },
    { name: 'Kecantikan', slug: 'kecantikan' },
    { name: 'Minuman', slug: 'minuman' },
  ]
  const categoryByName = new Map()
  const existingTree = await call('GET', '/categories')
  const flatten = (nodes) => {
    for (const node of nodes ?? []) {
      categoryByName.set(node.name, node.id)
      flatten(node.children)
    }
  }
  flatten(existingTree)

  for (const root of roots) {
    if (categoryByName.has(root.name)) continue
    const created = await call('POST', '/categories', root)
    categoryByName.set(created.name, created.id)
    console.log(`+ kategori ${created.name} (#${created.id})`)
  }

  // 2. Produk + varian
  const existing = await call('GET', '/products?limit=100')
  const existingSlugs = new Set((existing.items ?? []).map((p) => p.slug))

  let createdProducts = 0
  for (const item of products) {
    if (existingSlugs.has(item.slug)) continue
    const product = await call('POST', '/products', {
      name: item.name,
      slug: item.slug,
      description: item.description,
      category_id: categoryByName.get(item.category),
      status: 'active',
      images: item.images,
    })
    for (const variant of item.variants) {
      // Endpoint create belum menyimpan opsi dan SKU unik bentrok dengan varian
      // yang sudah ada, jadi buat dengan SKU sementara lalu PUT dengan data final.
      const tempSku = `TMP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      const created = await call('POST', `/products/${product.id}/variants`, { ...variant, sku: tempSku })
      await call('PUT', `/variants/${created.id}`, variant)
    }
    createdProducts++
    console.log(`+ produk ${product.name} (#${product.id}) dengan ${item.variants.length} varian`)
  }
  if (createdProducts === 0) console.log('Produk demo sudah ada, dilewati.')

  // 3. Voucher (abaikan bila kode sudah ada)
  const vouchers = [
    { code: 'HEMAT20RB', discount_type: 'amount', discount_value: 20000, min_spend: 100000, usage_limit: 50 },
    { code: 'DISKON10', discount_type: 'percent', discount_value: 10, min_spend: 150000, usage_limit: 0 },
  ]
  for (const voucher of vouchers) {
    try {
      const created = await call('POST', '/vouchers', {
        ...voucher,
        expires_at: new Date(Date.now() + 30 * 86400_000).toISOString(),
      })
      console.log(`+ voucher ${created.code}`)
    } catch (err) {
      if (String(err.message).toLowerCase().includes('duplicate') || err.status === 409) {
        console.log(`= voucher ${voucher.code} sudah ada`)
      } else {
        console.warn(`! voucher ${voucher.code}: ${err.message}`)
      }
    }
  }

  // 4. Reindex pencarian (opsional)
  try {
    const reindex = await call('POST', '/products/_reindex')
    console.log(`✓ reindex pencarian: ${reindex.indexed} produk`)
  } catch (err) {
    console.warn(`! reindex dilewati: ${err.message}`)
  }

  const finalList = await call('GET', '/products?limit=100')
  console.log(`\nSelesai. Total produk di etalase: ${(finalList.items ?? []).length}`)
  console.log(`Login demo: ${USERNAME} / ${PASSWORD}`)
}

main().catch((err) => {
  console.error('Gagal seed:', err.message)
  process.exit(1)
})
