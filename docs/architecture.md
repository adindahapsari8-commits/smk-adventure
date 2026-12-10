# SMK ADVENTURE — VERSION 1.0 (Architecture & Cloudflare Adaptation)

**Jenis Produk:** Gamification-Based School Promotion Platform (PWA)  
**Target Event:** 14 Desember 2026  
**Bahasa:** Indonesia  
**Desain:** Futuristic Gaming, Neon, Modern, Interaktif  

## 1. Identitas & Visi
- **Nama:** SMK ADVENTURE
- **Tagline:** Explore • Play • Challenge • Win!
- **Kompetensi Keahlian:**
  1. **DPIB** (Desain Pemodelan dan Informasi Bangunan) — Dunia: *YOUNG ARCHITECT*
  2. **TITL** (Teknik Instalasi Tenaga Listrik) — Dunia: *ELECTRIC MASTER*
  3. **TP** (Teknik Pemesinan) — Dunia: *YOUNG ENGINEER*
- **Prinsip Utama:** *GAME FIRST, EDUCATION INSIDE, PROMOTION NATURALLY.*

## 2. Arsitektur Cloudflare Stack
- **Runtime & Hosting:** Next.js (App Router) berjalan di **Cloudflare Workers** melalui `vinext` + **Workers Static Assets**.
- **Database:** **Cloudflare D1** (SQLite managed, ACID, migrasi SQL di `migrations/`, transaksi atomik via `db.batch()`).
- **Object Storage:** **Cloudflare R2** (`ASSETS_BUCKET`) untuk upload aset media admin + `/public/images` untuk aset statis inti.
- **Caching:** **Workers Cache** (profil sekolah 1 jam, jurusan 1 jam, konten game 10 menit, leaderboard 5–10 detik; saldo poin tidak di-cache).
- **Keamanan & Privasi Siswa:**
  - Pemain hanya menggunakan nama panggilan (`nickname`) & avatar (tanpa NIK/alamat/HP/chat publik).
  - Sesi pemain & admin menggunakan signed `HttpOnly` cookie (Web Crypto API HMAC-SHA256 / PBKDF2).
  - `correct_answer` tidak pernah dikirim ke browser.
  - Validasi skor, XP, poin, penukaran hadiah, dan hasil Spin Wheel 100% di server dengan idempotency key & atomic stock/point updates.
  - RBAC: `PLAYER`, `OPERATOR`, `ADMIN`.
- **Observability:** `observability.enabled = true` dan `observability.traces.enabled = true`.
