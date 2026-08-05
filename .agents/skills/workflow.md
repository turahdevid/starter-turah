# AI Agent Order Execution & Task Workflow Standard

Dokumen ini mendefinisikan alur kerja (workflow) wajib yang harus dipatuhi oleh AI Agent dalam mengeksekusi setiap perintah atau permintaan (request) fitur dari pengguna.

---

## Alur Kerja Wajib (Mandatory Order Workflow)

Setiap kali menerima perintah/request pembuatan atau perubahan fitur, AI Agent **WAJIB** mengikuti tahapan berikut secara berurutan:

```text
[TERIMA PERINTAH]
       │
       ▼
1. Baca & Pahami BRD Document
       │
       ▼
2. Analisis & Cek Prisma Schema (schema.prisma)
   ├── Membutuhkan Database?
   │     ├── YA ──► Cek keberadaan Tabel/Model di schema.prisma
   │     │           ├── Belum ada ──► Buat/Update Model Prisma, Migration/Push & Seed
   │     │           └── Sudah ada ──► Lanjut ke langkah 3
   │     └── TIDAK ──► Lanjut ke langkah 3
       │
       ▼
3. Implementasi Halaman, Features & Components
   └── Mengikuti seluruh aturan & standar pada rules.md
```

---

## Detail Tahapan Workflow

### Tahap 1: Pembacaan & Pemahaman BRD Document
- **Instruksi**: Sebelum menulis kode atau membuat komponen, AI Agent harus membaca dan menganalisis dokumen BRD (Business Requirements Document) terkait proyek/fitur yang diminta.
- **Tujuan**: Memastikan pemahaman menyeluruh terhadap kebutuhan bisnis, *user story*, alur data, serta spesifikasi fitur sebelum eksekusi teknis.

---

### Tahap 2: Evaluasi & Penyiapan Database (`schema.prisma`)
- **Instruksi**:
  1. Analisis apakah request yang diberikan memerlukan penyimpanan/interaksi database.
  2. **Jika TIDAK membutuhkan database**: Langsung lanjut ke Tahap 3.
  3. **Jika MEMBUTUHKAN database**:
     - Cek file `schema.prisma` (misal: `prisma/schema.prisma`) untuk mengonfirmasi apakah tabel/model pendukung sudah tersedia.
     - **Jika tabel/model BELUM ADA**:
       - Buat atau update model Prisma sesuai kebutuhan relasi, tipe data, indeks, dan *foreign key*.
       - Jalankan perintah sinkronisasi schema (`pnpm prisma db push` / `npx prisma db push`).
       - Update seed data di `prisma/seed.ts` (jika fitur membutuhkan default role/permission/data master) dan eksekusi seed.
     - **Jika tabel/model SUDAH ADA**: Pastikan field yang dibutuhkan sudah lengkap dan sesuai.

---

### Tahap 3: Implementasi UI, Halaman, & API sesuai `rules.md`
- **Instruksi**: Setelah urusan database diselesaikan (atau dipastikan tidak diperlukan), lanjutkan ke tahap pembuatan halaman, komponen UI, tRPC router / API, dan logika aplikasi.
- **Standar Eksekusi**: Seluruh implementasi pada tahap ini **WAJIB mematuhi penuh** standar yang tertuang dalam [rules.md](file:///c:/Users/DELL/Videos/trhp/konten/clipper-ai/.agents/skills/rules.md), antara lain:
  - *Search First Rule* (Re-use komponen & fungsi existing).
  - Type Safety & Strict TypeScript (tanpa `any`).
  - Integrasi RBAC (Permissions & Protection).
  - Form validation dengan Zod & React Hook Form.
  - UI Styling menggunakan shadcn/ui & CSS variables theme.
  - Menggunakan `SmartTable`, `FormDialog`, dan `SmartDialog` sesuai konvensi.
  - QA & Validation (Build check, typecheck, linting).
