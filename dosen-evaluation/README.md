# Sistem Penilaian & Evaluasi Dosen (XAMPP MySQL + Node/Express + React)

## Fitur sesuai aturan tugas
- 2 hak akses: **Mahasiswa** dan **Admin**
- Mahasiswa:
  - Login/registrasi
  - Melihat daftar dosen + statistik rating
  - Mengisi penilaian (rating 1-5 per pertanyaan) + komentar/saran
- Admin:
  - Dashboard statistik (total dosen/MK/penilaian + chart top dosen)
  - CRUD dosen, mata kuliah, pertanyaan
  - Mengatur dosen mengajar MK (mapping)
  - Melihat komentar terbaru

## Cara menjalankan (ringkas)
### 1) Database (XAMPP)
- Jalankan XAMPP: Apache + MySQL
- phpMyAdmin → SQL:
  1) `backend/sql/schema.sql`
  2) `backend/sql/seed.sql`

### 2) Backend
```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

### 3) Frontend
```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

## Akun demo
- Admin: admin@kampus.ac.id / Admin123!
- Mahasiswa: mhs1@kampus.ac.id / Mhs12345
