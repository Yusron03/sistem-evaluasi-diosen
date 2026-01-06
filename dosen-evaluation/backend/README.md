# Backend - Sistem Penilaian & Evaluasi Dosen (Node.js + Express + MySQL/XAMPP)

## Setup
1) Jalankan XAMPP: **Apache + MySQL**.
2) Buka **phpMyAdmin** → tab **SQL**
   - Jalankan: `sql/schema.sql`
   - Lalu jalankan: `sql/seed.sql`

3) Copy `.env.example` jadi `.env` lalu sesuaikan:
- `DB_USER`, `DB_PASSWORD` (default XAMPP biasanya `root` dan password kosong)
- `JWT_SECRET` wajib diisi
- `CORS_ORIGIN` default `http://localhost:5173`

4) Install & run
```bash
npm install
npm run dev
```

Cek kesehatan API:
- `GET http://localhost:5001/api/health`
