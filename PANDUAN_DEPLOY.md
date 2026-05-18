# 🍯 Panduan Deploy Honey Boo Content Hub
**Gratis total. Estimasi waktu: 30-45 menit.**

---

## Ringkasan Biaya
| Layanan | Biaya |
|---|---|
| Supabase (database + auth) | **GRATIS** |
| Vercel (hosting) | **GRATIS** |
| Gemini API (AI brief generator) | **GRATIS** (1,500 req/hari) |
| **Total** | **Rp 0 / bulan** |

---

## LANGKAH 1 — Setup Supabase (Database & Login)

### 1.1 Buat akun Supabase
1. Buka **https://supabase.com**
2. Klik **Start your project** → daftar dengan Google
3. Klik **New Project**
4. Isi:
   - **Name:** `honeyboo-content-hub`
   - **Database Password:** buat password kuat, **simpan di tempat aman**
   - **Region:** pilih `Southeast Asia (Singapore)`
5. Klik **Create new project** → tunggu ~2 menit

### 1.2 Jalankan schema database
1. Di sidebar kiri, klik **SQL Editor**
2. Klik **New query**
3. Buka file `supabase/schema.sql` dari folder project ini
4. Copy semua isinya, paste ke SQL Editor
5. Klik **Run** (tombol hijau)
6. Pastikan muncul pesan sukses di bawah

### 1.3 Ambil API keys Supabase
1. Di sidebar kiri, klik **Project Settings** (ikon gear)
2. Klik **API**
3. Catat dua nilai ini:
   - **Project URL** → contoh: `https://abcdefgh.supabase.co`
   - **anon public key** → string panjang yang dimulai `eyJ...`

### 1.4 Buat akun admin (Shierly)
1. Di sidebar kiri, klik **Authentication** → **Users**
2. Klik **Add user** → **Create new user**
3. Isi:
   - **Email:** email kamu (Shierly)
   - **Password:** password pilihan kamu
   - **Auto confirm user:** centang ✓
4. Klik **Create user**
5. Catat **User UID** yang muncul (format: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)
6. Kembali ke **SQL Editor**, jalankan query ini (ganti `USER_UID_KAMU`):
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE id = 'USER_UID_KAMU';
   ```

---

## LANGKAH 2 — Dapatkan Gemini API Key (Gratis)

1. Buka **https://aistudio.google.com/app/apikey**
2. Login dengan akun Google
3. Klik **Create API key**
4. Pilih **Create API key in new project**
5. Copy API key yang muncul (format: `AIza...`)
6. **Simpan baik-baik** — ini kunci AI-nya

---

## LANGKAH 3 — Deploy ke Vercel

### 3.1 Upload code ke GitHub
1. Buka **https://github.com** → daftar/login
2. Klik **+** → **New repository**
3. Nama: `honeyboo-content-hub`
4. Pilih **Private** → klik **Create repository**
5. Install **GitHub Desktop** dari https://desktop.github.com
6. Di GitHub Desktop: **File** → **Add local repository** → pilih folder `honeyboo-app`
7. Klik **Publish repository** → pastikan **Private** → **Publish**

### 3.2 Deploy di Vercel
1. Buka **https://vercel.com** → daftar dengan GitHub
2. Klik **New Project**
3. Pilih repository `honeyboo-content-hub` → klik **Import**
4. Di bagian **Environment Variables**, tambahkan satu per satu:

   | Key | Value |
   |---|---|
   | `REACT_APP_SUPABASE_URL` | URL dari langkah 1.3 |
   | `REACT_APP_SUPABASE_ANON_KEY` | anon key dari langkah 1.3 |
   | `REACT_APP_GEMINI_KEY` | API key dari langkah 2 |

5. Klik **Deploy** → tunggu ~3 menit
6. Selesai! Kamu akan dapat URL seperti `https://honeyboo-content-hub.vercel.app`

---

## LANGKAH 4 — Tambah Akun Anggota Tim

Setelah deploy berhasil dan kamu sudah bisa login sebagai admin:

1. Login dengan akun Shierly (admin)
2. Klik menu **Admin View** di sidebar
3. Klik tab **Kelola Anggota**
4. Tambahkan satu per satu:
   - Fara
   - Dewi
   - Ana
   - Levina
   - Aida
   - Meli
5. Bagikan email & password awal ke masing-masing anggota
6. Minta mereka ganti password setelah login pertama

---

## LANGKAH 5 — Bagikan URL ke Tim

Setelah semua akun dibuat, bagikan URL app ke seluruh tim:
```
https://honeyboo-content-hub.vercel.app
```

Bisa diakses dari laptop maupun HP browser manapun.

---

## Troubleshooting Umum

**"Error: relation does not exist"**
→ Schema SQL belum dijalankan. Ulangi langkah 1.2.

**Login tidak bisa masuk**
→ Pastikan email sudah di-confirm di Supabase (langkah 1.4 poin "Auto confirm user" harus dicentang).

**AI tidak generate apa-apa**
→ Cek Gemini API key sudah benar di Vercel Environment Variables. Setelah update env var, klik **Redeploy** di Vercel.

**Data tidak tersimpan**
→ Cek Supabase URL dan anon key sudah benar di environment variables.

---

## Update App di Masa Depan

Kalau ada perubahan code yang aku buatkan:
1. Replace file yang berubah di folder project
2. Di GitHub Desktop: tulis commit message → **Commit** → **Push**
3. Vercel akan otomatis redeploy dalam ~2 menit

---

## Kontak & Bantuan

Kalau stuck di langkah manapun, screenshot error-nya dan tanya ke Claude — aku bisa bantu debug step by step.
