# SMK ADVENTURE — V1.0 (Cloudflare Stack)

**Explore • Play • Challenge • Win!**  
Platform PWA gamifikasi promosi sekolah untuk jurusan **DPIB (Young Architect)**, **TITL (Electric Master)**, dan **TP (Young Engineer)** yang berjalan 100% di **Cloudflare Workers (`vinext`) + Cloudflare D1 + Cloudflare R2 + Workers Cache**.

## Fitur Utama
- **Player Journey:** Landing Page Futuristik, Registrasi Tanpa Data Sensitif (Nickname + 8 Avatar), Adventure Dashboard (Level, XP, Poin, Badge, Progres Misi).
- **3 Dunia Jurusan & 4 Tipe Mini Games:** Quiz Battle, Tebak Gambar Teknis (SVG), Susun Puzzle Mobile-Friendly, dan Matching Game — seluruh validasi jawaban & skor dihitung di server (anti-cheat).
- **Gamification:** 7 Achievement/Badge otomatis, 6 Event Missions + klaim Tiket Spin, Live Leaderboard dengan Podium Top 3, Lucky Spin Wheel (server-side randomization), dan Reward Center (penukaran poin atomik & kode klaim sekali pakai).
- **Operator Stand Dashboard (`/operator`):** Verifikasi kode klaim hadiah, antrean klaim pending, dan pencarian pemain.
- **Admin Control Panel (`/admin`):** KPI Event, popularitas jurusan, manajemen stok/bobot hadiah, tambah soal, kunci kompetisi leaderboard, generator QR Code siap cetak, audit log, dan export laporan CSV.

## Pengembangan Lokal (Cloudflare D1 Lokal)

```bash
# 1. Install dependencies
npm install

# 2. Jalankan migrasi & seed data ke D1 lokal
npm run db:migrate:local

# 3. Jalankan dev server (workerd + D1 lokal)
npm run dev
```

### Akun Default Development
- **Admin:** `admin` / `admin123` (buka `/admin`)
- **Operator:** `operator` / `operator123` (buka `/operator`)

> **Penting sebelum acara:** Ganti password akun default dan set secret session production!

## Deployment ke Cloudflare Workers

```bash
# 1. Login ke akun Cloudflare
npx cf auth login

# 2. Buat database D1 production & salin database ID ke cloudflare.config.ts
npx cf d1 create smk-adventure-db

# 3. Buat bucket R2 (opsional untuk upload aset admin)
npx cf r2 bucket create smk-adventure-assets

# 4. Terapkan migrasi ke D1 remote
npx cf d1 migrations apply <DATABASE_ID>

# 5. Set secret sesi production
npx wrangler secret put APP_SESSION_SECRET --name smk-adventure

# 6. Build & Deploy ke Cloudflare Workers
npm run build
npm run deploy
```
