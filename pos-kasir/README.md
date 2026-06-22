# 📖 Dokumentasi Instalasi & Deployment — POS Kasir F&B

## Prasyarat

Sebelum mulai, pastikan software berikut sudah terinstall:

| Software | Versi Minimum | Link Download |
|---|---|---|
| **Node.js** | v18+ | https://nodejs.org |
| **PostgreSQL** | v14+ | https://www.postgresql.org/download |
| **Git** | any | https://git-scm.com |

---

## 🚀 Langkah Instalasi

### 1. Buat Database PostgreSQL

Buka terminal psql atau pgAdmin, lalu jalankan:

```sql
CREATE DATABASE pos_kasir;
```

Atau via terminal (pastikan PostgreSQL sudah berjalan):

```bash
psql -U postgres -c "CREATE DATABASE pos_kasir;"
```

---

### 2. Setup Backend

```bash
# Masuk ke folder backend
cd pos-kasir/backend

# Install dependencies
npm install

# Salin file .env
copy .env.example .env
```

Edit file `.env` sesuai konfigurasi PostgreSQL Anda:

```env
DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/pos_kasir"
JWT_SECRET="ganti_dengan_string_rahasia_panjang_acak"
JWT_EXPIRES_IN="8h"
PORT=5000
NODE_ENV=development
```

> Format URL: `postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE`
> Default user PostgreSQL biasanya `postgres`, port `5432`.

```bash
# Generate Prisma Client
npx prisma generate

# Jalankan migrasi database
npx prisma migrate dev --name init

# Isi data awal (seed)
node prisma/seed.js
```

**Verifikasi seed berhasil:**
```
✅ Categories created: [ 'Minuman', 'Makanan', 'Snack' ]
✅ Products created: 10 items
✅ Snacks created
✅ Users created:
   owner  / owner123  (OWNER)
   admin  / admin123  (ADMIN)
   kasir1 / kasir123  (KASIR)
   kasir2 / kasir456  (KASIR)
🎉 Seed completed successfully!
```

```bash
# Jalankan backend server
npm run dev
# → Server berjalan di http://localhost:5000
```

---

### 3. Setup Frontend

```bash
# Masuk ke folder frontend (buka terminal baru)
cd pos-kasir/frontend

# Install dependencies
npm install

# Jalankan development server
npm run dev
# → Frontend berjalan di http://localhost:5173
```

---

## 🌐 Akses Aplikasi

Buka browser dan kunjungi: **http://localhost:5173**

### Akun Demo

| Username | Password | Role | Akses |
|---|---|---|---|
| `owner` | `owner123` | OWNER | Semua fitur |
| `admin` | `admin123` | ADMIN | Semua kecuali hapus user |
| `kasir1` | `kasir123` | KASIR | Transaksi, Shift, Laporan Harian |

---

## 📂 Struktur Folder Lengkap

```
pos-kasir/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       ← Database schema (PostgreSQL)
│   │   └── seed.js             ← Data awal
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── userController.js
│   │   │   ├── categoryController.js
│   │   │   ├── productController.js
│   │   │   ├── shiftController.js
│   │   │   ├── transactionController.js
│   │   │   ├── reportController.js
│   │   │   └── auditController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   ├── categories.js
│   │   │   ├── products.js
│   │   │   ├── shifts.js
│   │   │   ├── transactions.js
│   │   │   └── reports.js
│   │   └── app.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── favicon.svg
    ├── src/
    │   ├── api/
    │   │   ├── axios.js
    │   │   ├── auth.js
    │   │   ├── products.js
    │   │   ├── categories.js
    │   │   ├── shifts.js
    │   │   ├── transactions.js
    │   │   ├── reports.js
    │   │   └── users.js
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── Sidebar.jsx
    │   │   │   ├── Header.jsx
    │   │   │   └── MainLayout.jsx
    │   │   └── ui/
    │   │       └── Modal.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── TransactionPage.jsx
    │   │   ├── ProductsPage.jsx
    │   │   ├── ShiftsPage.jsx
    │   │   ├── DailyReportPage.jsx
    │   │   ├── MonthlyReportPage.jsx
    │   │   └── UsersPage.jsx
    │   ├── store/
    │   │   ├── authStore.js
    │   │   ├── cartStore.js
    │   │   ├── shiftStore.js
    │   │   └── uiStore.js
    │   ├── utils/
    │   │   └── format.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
```

---

## 🔌 API Endpoints

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Login | ❌ |
| POST | `/api/auth/logout` | Logout | ✅ |
| GET  | `/api/auth/me` | Info user | ✅ |
| GET  | `/api/users` | Daftar user | OWNER/ADMIN |
| POST | `/api/users` | Tambah user | OWNER/ADMIN |
| PUT  | `/api/users/:id` | Edit user | OWNER/ADMIN |
| GET  | `/api/categories` | Kategori | ✅ |
| GET  | `/api/products` | Produk | ✅ |
| POST | `/api/products` | Tambah produk | OWNER/ADMIN |
| PUT  | `/api/products/:id` | Edit produk | OWNER/ADMIN |
| DELETE | `/api/products/:id` | Nonaktifkan | OWNER/ADMIN |
| GET  | `/api/shifts/active` | Shift aktif | ✅ |
| POST | `/api/shifts/open` | Buka shift | ✅ |
| POST | `/api/shifts/close` | Tutup shift | ✅ |
| GET  | `/api/shifts` | Riwayat shift | OWNER/ADMIN |
| POST | `/api/transactions` | Buat transaksi | ✅ |
| GET  | `/api/transactions` | Daftar transaksi | ✅ |
| POST | `/api/transactions/:id/cancel` | Batalkan | ✅ |
| GET  | `/api/reports/dashboard` | KPI dashboard | OWNER/ADMIN |
| GET  | `/api/reports/daily` | Laporan harian | ✅ |
| GET  | `/api/reports/monthly` | Laporan bulanan | OWNER/ADMIN |
| GET  | `/api/reports/export/daily` | Export Excel | ✅ |

---

## 🎨 Design System

| Token | Nilai |
|---|---|
| Cream 100 | `#F8F5EE` |
| Brown 500 | `#8B5E3C` |
| Dark 900 | `#1A1A1A` |
| Font | Inter (Google Fonts) |

---

## 🛠️ Perintah Berguna

```bash
# Backend
npm run dev          # Dev server dengan hot reload
npm run db:migrate   # Jalankan migrasi
npm run db:seed      # Isi ulang data awal
npm run db:reset     # Reset + seed ulang
npm run db:studio    # Buka Prisma Studio (GUI database)

# Frontend
npm run dev          # Dev server Vite
npm run build        # Build production
npm run preview      # Preview production build
```

---

## 🚀 Deployment Production

### Backend (VPS/Server)

```bash
# Install PM2
npm install -g pm2

# Build dan start
cd backend
NODE_ENV=production pm2 start src/app.js --name pos-backend

# Auto-restart saat reboot
pm2 startup
pm2 save
```

### Frontend (Build)

```bash
cd frontend
npm run build
# Output: dist/ folder → deploy ke Nginx/Apache/Vercel
```

### Nginx Config (Contoh)

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    root /var/www/pos-kasir/frontend/dist;
    index index.html;
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 🔐 Keamanan Production

1. Ganti `JWT_SECRET` dengan string acak panjang (min 32 karakter)
2. Gunakan HTTPS (SSL certificate via Certbot/Let's Encrypt)
3. Ganti password database default
4. Set `NODE_ENV=production`
5. Batasi akses PostgreSQL hanya dari localhost (`pg_hba.conf`)

---

## ❓ Troubleshooting

**Error: Database connection failed**
→ Periksa `DATABASE_URL` di `.env`, pastikan PostgreSQL berjalan di port 5432

**Error: password authentication failed for user "postgres"**
→ Ganti password di `.env` sesuai password PostgreSQL Anda

**Error: npm not recognized**
→ Install Node.js dari https://nodejs.org dan restart terminal

**Error: Port 5000 already in use**
→ Ganti `PORT=5001` di `.env` backend

**Frontend tidak bisa terhubung ke backend**
→ Pastikan backend berjalan di port 5000, cek `vite.config.js` proxy

**Error: role "postgres" does not exist**
→ Ganti username di DATABASE_URL dengan user PostgreSQL yang ada (cek dengan `\du` di psql)
