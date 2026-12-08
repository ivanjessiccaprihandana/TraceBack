# TraceBack

TraceBack adalah aplikasi fullstack pengelolaan retur barang untuk tim customer service, gudang, teknisi, dan admin. Alur kerja dijaga di backend dari pengajuan, penerimaan, pemeriksaan, keputusan, hingga selesai—lengkap dengan foto bukti, audit trail, dan mutasi stok atomik.

![Screenshot](docs/screenshot.png)

## Stack

- Frontend: React 19, Vite, TypeScript, Tailwind CSS, Radix/shadcn-style primitives, TanStack Query
- Backend: NestJS, Passport JWT, class-validator
- Data: PostgreSQL, Prisma ORM
- Test: Jest

## Menjalankan lokal

Prasyarat: Node.js 20+, npm, Docker Desktop.

```bash
copy .env.example .env
docker compose up -d
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Buka `http://localhost:5173`. API tersedia di `http://localhost:3000/api`.

Jika memakai macOS/Linux, ganti perintah `copy` dengan `cp`.

## Akun demo

Semua akun menggunakan kata sandi `demo123`.

| Peran | Email | Tanggung jawab utama |
| --- | --- | --- |
| CS | `cs@traceback.id` | Membuat pengajuan dan mengunggah bukti |
| Gudang | `gudang@traceback.id` | Menerima unit dan menyelesaikan serah terima |
| Teknisi | `teknisi@traceback.id` | Memeriksa unit dan menentukan keputusan |
| Admin | `admin@traceback.id` | Akses penuh pada transisi yang valid |

## Alur status

```text
Diajukan → Diterima gudang → Pemeriksaan ┬→ Perbaikan ─────┐
                                         ├→ Penggantian ───┼→ Selesai
                                         └→ Ditolak ───────┘
```

Transisi tidak dapat dilompati. Backend memvalidasi peran dan status asal. Perubahan status, aktivitas, mutasi stok, dan saldo stok terkait ditulis dalam satu transaksi database.

## Perintah penting

```bash
npm run dev          # frontend + backend
npm run build        # build produksi semua workspace
npm test             # test hak akses dan transisi status
npm run db:seed      # reset dan isi data demo realistis
```

## Struktur

```text
frontend/            React + Vite UI
backend/src/         modul NestJS
backend/prisma/      schema dan seed
backend/uploads/     foto bukti lokal
docker-compose.yml   PostgreSQL lokal
```

Upload dibatasi ke JPG, PNG, atau WebP maksimal 5 MB. Untuk production, pindahkan penyimpanan file dari disk lokal ke object storage dan ganti `JWT_SECRET` dengan nilai acak yang kuat.

## Author

**Ivan Dhany Jessicca Prihandana** · [GitHub @ivanjessiccaprihandana](https://github.com/ivanjessiccaprihandana)
