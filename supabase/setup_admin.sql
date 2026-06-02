-- ============================================================
-- HONEY BOO — SETUP ADMIN BARU
-- Paste & jalankan di Supabase → SQL Editor
-- ============================================================


-- ============================================================
-- LANGKAH 1: Buat akun admin baru (bisnisindoinovatif.id@gmail.com)
-- ============================================================
-- Trigger handle_new_user akan otomatis buat profil dari raw_user_meta_data

INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'bisnisindoinovatif.id@gmail.com',
  crypt('HoneyBooAdmin2025!', gen_salt('bf')),  -- ← ganti password sesuai keinginanmu
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"nama": "Admin", "role": "admin"}',
  now(),
  now(),
  '', '', '', ''
);

-- Pastikan profil admin sudah ter-set role = admin
-- (jaga-jaga jika trigger tidak menangkap metadata dengan benar)
UPDATE public.profiles
SET role = 'admin', nama = 'Admin'
WHERE id = (
  SELECT id FROM auth.users
  WHERE email = 'bisnisindoinovatif.id@gmail.com'
);


-- ============================================================
-- LANGKAH 2: Ubah Shierly dari admin → member biasa
-- ============================================================

UPDATE public.profiles
SET role = 'member'
WHERE nama = 'Shierly';


-- ============================================================
-- CEK HASIL (opsional — jalankan untuk verifikasi)
-- ============================================================
SELECT
  u.email,
  p.nama,
  p.role,
  p.created_at
FROM auth.users u
JOIN public.profiles p ON p.id = u.id
ORDER BY p.role DESC, p.nama ASC;
