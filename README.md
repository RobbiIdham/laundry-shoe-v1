# Kasir Order Cuci Sepatu (V1.0)

Aplikasi kasir dan manajemen pesanan cuci sepatu berbasis **Node.js/Express**, **PostgreSQL**, dan **React** dengan gaya antarmuka _Neo-Brutalism_.

## Fitur V1.0

- **Input Pesanan Baru**: Pencatatan data pelanggan, detail sepatu (merek, warna, ukuran, catatan), layanan, metode pembayaran (`QRIS` / `TUNAI`), dan status pembayaran (`LUNAS`).
- **Kode Pesanan Otomatis**: Format `SH-YYYYMMDD-XXX`.
- **Estimasi Waktu Ambil (WIB)**: Perhitungan otomatis menyesuaikan jam operasional (`08:00 – 20:00`).
- **Daftar Pesanan & Pencarian**: Pencarian real-time berdasarkan kode `SH-...` atau nama pelanggan, serta _refresh_ otomatis.
- **Alur Status Pesanan**: `DITERIMA` → `DICUCI` → `SIAP_DIAMBIL` → `SUDAH_DIAMBIL` (dengan pencatatan otomatis `picked_up_at` saat diambil).
- **Cetak Dual-Sheet (2 Lembar)**: Modal struk yang bisa dibuka dari daftar pesanan dan dicetak terpisah menjadi:
  1. **Bukti Pegangan Pelanggan**
  2. **Label Identitas Sepatu**

## Struktur Folder

```text
.
├── backend/     # REST API Express & query PostgreSQL
├── frontend/    # Aplikasi React (Vite + Tailwind CSS)
└── README.md
```

## Menjalankan Secara Lokal

### 1. Backend

```bash
cd backend
npm install
```

Buat file `.env` (jangan di-commit ke Git) dengan konfigurasi PostgreSQL kamu, misalnya:

```env
PORT=5000
DATABASE_URL=postgres://USER:PASSWORD@localhost:5432/cuci_sepatu_v1
```

Jalankan server:

```bash
npm run dev
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

## Catatan Keamanan & Rilis

- File rahasia seperti `.env` dan folder `node_modules/` dikecualikan melalui `.gitignore`.
- Disarankan menandai rilis ini dengan Git tag `v1.0.0` sebelum memulai pengembangan **V2.0**.

## Rencana V2.0

- Multi-sepatu dalam satu pesanan & fitur DP / pelunasan saat ambil.
- Riwayat transaksi, rekap pendapatan, dan filter status lanjutan.
- Pengaturan layanan & tarif dinamis dari dashboard.
