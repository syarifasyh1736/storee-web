# storee-web

Frontend untuk **[Storee](https://github.com/Hidayathamir/storee)** — etalase belanja rapi untuk backend Go Storee.

Dibangun dengan **Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router + TanStack Query**.

## Lihat cepat

```bash
npm install
npm run dev
# buka http://localhost:5173
```

Backend harus jalan di `http://localhost:23001` (default proxy dev Vite: `/api` dan `/image` → `http://localhost:23001`).

Ingin data contoh supaya etalase tidak kosong?

```bash
npm run seed:demo
# membuat akun demo, 5 kategori, 9 produk + varian, 2 voucher
# login demo: storee_demo / storee12345678
```

> Gambar produk contoh memakai URL Unsplash. Kalau ingin gambar tersimpan di MinIO backend, upload lewat panel **Kelola toko → ikon gambar** pada produk.

## Alur belanja (berurutan)

Setiap halaman belanja menampilkan indikator langkah yang sama (`ShoppingSteps`):

1. **Pilih produk** — beranda → detail produk: pilih varian → atur jumlah → **+ Keranjang** atau **Beli sekarang** (langsung ke checkout).
2. **Keranjang** — cek item, atur jumlah, pakai kode voucher (opsional) di sini saja, lalu **Lanjut ke Checkout**.
3. **Checkout** — pilih/tambah alamat → cek ringkasan pesanan (voucher yang dipakai ikut tampil) → **Buat pesanan & lanjut bayar**.
4. **Bayar** — di halaman pesanan: **Bayar sekarang** → pilih metode simulasi → konfirmasi pembayaran.
5. **Selesai** — penjual membuat resi lewat **Kelola toko → Pengiriman**; pembeli menekan **Pesanan sudah diterima**, lalu bisa menulis ulasan.

Halaman **Pesanan** punya filter status (Perlu dibayar / Diproses / Dikirim / Selesai / Dibatalkan), dan halaman detail pesanan selalu menampilkan kotak **"Langkah berikutnya"**. Alat penjual (termasuk pembuat flash sale cepat) dikumpulkan di **Kelola toko** (`/seller`), terpisah dari halaman pembeli.

## Fitur

- **Etalase** — hero editorial, ticker promo, strip flash sale aktif, kategori (butuh login), katalog dengan pencarian, filter kategori, muat lebih banyak, wishlist cepat di kartu produk.
- **Detail produk** — galeri, rating & ulasan (tulis ulasan hanya untuk pembeli dengan pesanan selesai), pemilih varian dengan harga flash sale, stok, tombol tambah keranjang / beli sekarang, wishlist, produk terkait.
- **Keranjang & checkout** — ubah jumlah, hapus item, cek voucher (`POST /cart/preview`), pilih/tambah alamat, buat pesanan dari keranjang, voucher terbawa ke checkout.
- **Pesanan** — daftar pesanan, status + countdown batas bayar, detail pesanan, simulasi pembayaran (`mock_card` / `mock_bank`) lalu konfirmasi gateway, batalkan pesanan, info pengiriman, konfirmasi pesanan diterima.
- **Akun** — profil (nama, bio, avatar), ganti kata sandi, status verifikasi email, alamat pengiriman (CRUD + alamat utama), wishlist, notifikasi (tandai dibaca / semua).
- **Promo** — daftar voucher (salin kode), cek kode voucher terhadap keranjang, jadwal flash sale + countdown, pembuat flash sale cepat.
- **Kelola toko** — CRUD produk, upload foto produk (multipart ke MinIO), kelola varian (harga, stok, opsi), kategori (termasuk sub-kategori), voucher, antrean pengiriman (buat resi untuk pesanan yang sudah dibayar), reindex pencarian.
- **Auth** — register (validasi sandi minimal 12 karakter), login, verifikasi email (`/verify-email?token=...`), sesi JWT disimpan di `localStorage` (`storee_token`).
- **Responsif** — navigasi drawer di mobile, layout grid adaptif, fokus keyboard terlihat, menghormati `prefers-reduced-motion`.

## Konfigurasi environment

Salin `.env.example` → `.env` bila perlu. Defaultnya sudah jalan untuk dev lokal.

| Variabel | Default | Fungsi |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `/api` | Base URL API di bundle browser. Isi absolut (mis. `https://api.domainmu.id/api`) bila frontend di-host terpisah. |
| `VITE_PROXY_TARGET` | `http://localhost:23001` | Target proxy dev Vite untuk `/api` dan `/image` (hanya dipakai saat `vite dev`). |
| `VITE_SWAGGER_URL` | `http://localhost:23001/swagger/index.html` | Link dokumentasi API di footer. |
| `VITE_DEMO_USERNAME` / `VITE_DEMO_PASSWORD` | _(kosong)_ | Bila diisi, halaman login menampilkan tombol "Isi akun demo". |

### Akses dari HP / jaringan lain

`vite.config.ts` sudah mengaktifkan proxy `/api` + `/image` dan mengizinkan host tunnel (`*.trycloudflare.com`, `*.ngrok-free.app`, dll). Jadi cukup tunnel port frontend:

```bash
npx vite --host 127.0.0.1 --port 5173
# terminal lain:
cloudflared tunnel --url http://localhost:5173
```

Buka URL `https://xxxx.trycloudflare.com` dari HP. Semua panggilan API dan gambar ikut lewat proxy Vite ke backend lokal, jadi backend tidak perlu diekspos terpisah.

## Skrip

| Perintah | Keterangan |
| --- | --- |
| `npm run dev` | Dev server Vite + HMR di `http://localhost:5173` |
| `npm run build` | Type-check (`tsc -b`) lalu build produksi ke `dist/` |
| `npm run preview` | Sajikan hasil build |
| `npm run lint` | ESLint |
| `npm run seed:demo` | Isi data demo lewat API (butuh backend jalan) |

## Struktur

```
src/
  components/
    account/AddressFormModal.tsx
    layout/AppLayout.tsx, Header.tsx, Footer.tsx
    product/ProductTile.tsx, VariantPicker.tsx
    ui/Button.tsx, Field.tsx, Modal.tsx, States.tsx
  context/AuthContext.tsx, ToastContext.tsx
  hooks/useCatalog.ts, useWishlist.ts
  lib/api.ts, utils.ts
  pages/HomePage, ProductDetailPage, CartPage, CheckoutPage, OrderPages,
        PromoPage, SellerPage, AccountPage, AddressesPage, WishlistPage,
        NotificationsPage, LoginPage, RegisterPage, VerifyEmailPage, NotFoundPage
  App.tsx (router) · main.tsx · index.css (design tokens) · types.ts
scripts/seed-demo.mjs
```

## Catatan integrasi backend

Beberapa perilaku backend yang diakomodasi di frontend:

- Endpoint **kategori, voucher, flash sale, pesanan, cart, wishlist, notifikasi** butuh login; tamu hanya bisa melihat produk publik.
- `GET /products` dan `GET /products/{id}` tidak menyertakan opsi varian, jadi detail produk & panel penjual juga memanggil `GET /products/{id}/variants`.
- `POST /products/{id}/variants` belum menyimpan `options`; frontend membuat varian lalu `PUT /variants/{id}` untuk menyimpan opsi (dan SKU final).
- Ulasan hanya bisa dibuat bila user punya pesanan **completed** untuk produk tersebut.
- `GET /orders/{id}/shipment` hanya ada setelah penjual membuat data pengiriman; pembayaran memakai alur simulasi `POST /orders/{id}/pay` → `POST /payments/{id}/confirm?token=...`.
- Gambar hasil upload memakai URL `/image/image/...`; helper `resolveImageUrl()` mengubahnya menjadi path relatif agar lewat proxy Vite.

## Lisensi

Mengikuti repo backend Storee.
