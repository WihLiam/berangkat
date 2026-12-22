# Berangkat

To-do list bertenaga jetpack. Setiap tugas adalah planet: selesaikan tugasnya, tancapkan benderanya, dan si berang terbang satu tingkat lebih dekat ke bulan.

**[Buka website](https://berangkat-sigma.vercel.app)** · API: https://berangkat-production.up.railway.app

**Next.js 16** (frontend) + **Laravel 13** (API) + **Tailwind CSS 4** + **SQLite / PostgreSQL**

![Halaman awal](docs/beranda.jpg)

| Daftar tugas | Galaksi |
| --- | --- |
| ![Daftar tugas](docs/tugas.jpg) | ![Tampilan galaksi](docs/galaksi.jpg) |

## Fitur

**Kriteria**

- Tambah todo dengan nama dan deskripsi
- Hapus todo
- Cari berdasarkan nama, hanya todo yang cocok yang tampil
- Tersimpan di database
- Responsive untuk HP, tablet, dan desktop

**Tambahan**

- Halaman awal yang diterbangkan dengan scroll, dari bumi sampai bulan
- Maskot vektor dengan banyak pose yang bereaksi terhadap isi daftar dan mengikuti kursor
- Tandai selesai, edit, dan urungkan hapus
- Tenggat, prioritas, saring status, dan urutkan
- Tampilan galaksi: ukuran planet menunjukkan prioritas
- Mode fokus: timer 5, 15, 25, atau 50 menit
- Bintang, pangkat, dan streak harian
- Tur panduan (tombol `?`), loading screen, scrollbar kustom, efek suara, tema siang dan malam
- Pintasan: `N` tugas baru, `/` cari, `?` bantuan

## Menjalankan di komputer sendiri

Butuh PHP 8.4+, Composer, dan Node.js 20.9+.

```bash
# Terminal 1: API di http://localhost:8000
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

```bash
# Terminal 2: website di http://localhost:3000
cd frontend
npm install
npm run dev
```

Tes backend: `cd backend && php artisan test`

## API

Semua endpoint wajib membawa header `X-Crew-Id` berisi UUID.

| Method | Endpoint | Kegunaan |
| --- | --- | --- |
| GET | `/api/todos` | Daftar todo |
| POST | `/api/todos` | Tambah: `name`, `description`, `priority`, `due_date` |
| PATCH | `/api/todos/{id}` | Ubah, atau `completed: true/false` |
| DELETE | `/api/todos/{id}` | Hapus |
| POST | `/api/todos/{id}/restore` | Urungkan hapus |
| POST | `/api/todos/{id}/focus` | Tambah menit fokus: `minutes` |
| GET | `/api/log` | Riwayat untuk bintang dan streak |

Tidak ada login. Browser membuat UUID acak saat pertama dibuka, dan API memakainya untuk memisahkan daftar tiap pengunjung. Akibatnya, daftar tidak ikut pindah ke perangkat lain.

## Deploy

**1. Backend, contoh di [Railway](https://railway.com/guides/laravel)**

1. Buat project, tambahkan database PostgreSQL, lalu tambahkan service dari repositori ini.
2. Di Settings service, isi Root Directory dengan `/backend`.
3. Isi Variables:

   ```
   APP_ENV=production
   APP_DEBUG=false
   APP_KEY=        # hasil: php artisan key:generate --show
   DB_CONNECTION=pgsql
   DB_URL=${{Postgres.DATABASE_URL}}
   RAILPACK_PHP_EXTENSIONS=pdo_pgsql
   LOG_CHANNEL=stderr
   ```

4. Deploy. Tabel database dibuat otomatis saat aplikasi pertama kali menyala.
5. Di Settings, bagian Networking, klik Generate Domain.

**2. Frontend di [Vercel](https://vercel.com/docs/monorepos)**

1. Import repositori ini dan pilih Root Directory `frontend`.
2. Tambahkan environment variable `API_URL` berisi domain backend, tanpa garis miring di akhir.
3. Deploy. Kalau `API_URL` diubah, deploy ulang karena nilainya dibaca saat build.

## Struktur

```
backend/   Laravel: routes/api.php, TodoController, model Todo, migrasi, tes
frontend/  Next.js: src/app (halaman), src/components, src/lib
```

Dibuat oleh William Alexia Christian
