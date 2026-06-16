# FinFlow Server

Backend REST API untuk **FinFlow (Financial Flow ERP)** — dibangun dengan **Bun + Hono + Prisma 7 + PostgreSQL**.
Frontend-nya ada di repo terpisah (Vue 3 + Vite).

---

## Tech Stack

| Komponen | Teknologi |
|----------|-----------|
| Runtime | [Bun](https://bun.sh) |
| Web framework | [Hono](https://hono.dev) |
| ORM | [Prisma 7](https://www.prisma.io) (generator `prisma-client` + driver adapter `@prisma/adapter-pg`) |
| Database | PostgreSQL 17 |
| Auth | JWT (`hono/jwt`, HS256) + hashing password **argon2id** via `Bun.password` |

---

## Struktur Folder

```
finflow-server/
├── prisma/
│   ├── schema.prisma        # generator (prisma-client) + datasource (postgresql)
│   ├── Auth.prisma          # model User
│   ├── Session.prisma       # model Session (riwayat / audit login)
│   ├── seed.ts              # seed user dummy (password di-hash)
│   └── migrations/          # riwayat migrasi SQL
├── src/
│   ├── index.ts             # entry Hono: CORS, /health, mount /auth, port
│   ├── lib/
│   │   ├── prisma.ts        # singleton PrismaClient + pg adapter
│   │   └── jwt.ts           # sign / verify access token
│   ├── modules/
│   │   └── auth/
│   │       ├── auth.routes.ts   # POST /auth/login, POST /auth/register
│   │       └── auth.service.ts  # logika register/login + catat session
│   └── generated/prisma/    # Prisma Client hasil generate (TIDAK di-commit)
├── prisma.config.ts         # config Prisma 7 (schema folder + DATABASE_URL)
├── tsconfig.json
├── .env                     # rahasia lokal (TIDAK di-commit)
├── .env.example             # contoh env
└── package.json
```

> Skema Prisma sengaja **multi-file** (`Auth.prisma`, `Session.prisma`, `schema.prisma`). Di `prisma.config.ts`, `schema` menunjuk ke folder `prisma` sehingga semua file `.prisma` digabung otomatis.

---

## Prasyarat

- [Bun](https://bun.sh) ≥ 1.3
- PostgreSQL 17 berjalan (default `localhost:5432`)

---

## Setup

```sh
# 1. Install dependencies
bun install

# 2. Siapkan environment
cp .env.example .env          # lalu isi DATABASE_URL & JWT_SECRET

# 3. Generate Prisma Client (folder src/generated/prisma di-gitignore)
bun run db:generate

# 4. Jalankan migrasi (buat tabel users & sessions)
bun run db:migrate

# 5. (opsional) Isi user dummy untuk test
bun run db:seed

# 6. Jalankan dev server
bun run dev                   # http://localhost:3000
```

> ⚠️ **Setelah mengubah schema Prisma + migrate, restart `bun dev` sepenuhnya** (Ctrl+C lalu jalankan lagi). Hot-reload tetap memakai PrismaClient lama yang di-cache, jadi model baru tidak terbaca sampai server di-restart.

---

## Environment Variables

| Variabel | Wajib | Contoh / Keterangan |
|----------|:-----:|---------------------|
| `DATABASE_URL` | ✅ | `postgresql://postgres:PASSWORD@localhost:5432/finflow?schema=public` (encode karakter spesial, mis. `#` → `%23`) |
| `JWT_SECRET` | ✅ | Secret untuk sign/verify JWT. Generate: `openssl rand -hex 32` |
| `PORT` | ➖ | Port server (default `3000`) |
| `FRONTEND_URL` | ➖ | Origin frontend untuk CORS (default `http://localhost:5173`) |

---

## Scripts

| Perintah | Fungsi |
|----------|--------|
| `bun run dev` | Jalankan server dengan hot-reload |
| `bun run db:generate` | Generate Prisma Client |
| `bun run db:migrate` | Buat & terapkan migrasi (dev) |
| `bun run db:deploy` | Terapkan migrasi (production) |
| `bun run db:studio` | Buka Prisma Studio (GUI database) |
| `bun run db:push` | Sinkron schema ke DB tanpa migrasi |
| `bun run db:seed` | Isi user dummy |

---

## API Endpoints

| Method | Path | Keterangan | Response |
|--------|------|------------|----------|
| `GET` | `/` | Cek dasar | `Hello Hono!` |
| `GET` | `/health` | Health check | `{ "status": "ok" }` |
| `POST` | `/auth/register` | Daftar user baru | `{ accessToken, user }` |
| `POST` | `/auth/login` | Login | `{ accessToken, user }` |

**Body** (`/auth/login` & `/auth/register`):
```json
{ "email": "admin@financialflow.com", "password": "admin123" }
```

**Contoh:**
```sh
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@financialflow.com","password":"admin123"}'
```

User dummy hasil `db:seed`:

| Email | Password | Role |
|-------|----------|------|
| `admin@financialflow.com` | `admin123` | admin |
| `user@financialflow.com` | `user123` | member |

Setiap login sukses dicatat ke tabel `sessions` (user, IP, user-agent, waktu) sebagai **audit log**.

---

## Catatan `.gitignore`

File berikut **tidak ikut di-commit** (lihat `.gitignore`):

- `node_modules/`
- `.env` dan `.env.*` (kecuali `.env.example`) — rahasia lokal
- `src/generated/prisma` — hasil generate Prisma Client

Karena itu, setelah `git clone`, **wajib** menjalankan: `bun install`, salin `.env`, lalu `bun run db:generate`.
