-- =====================================================================
-- KOPITA — DUMMY / SEED DATA
-- =====================================================================
-- Jalankan file ini SETELAH kopita_schema.sql berhasil dieksekusi.
-- Skenario: 3 koperasi desa, masing-masing dengan anggota, pengurus,
-- simpanan, RAT, dokumen, voting, forum, event, gamification, reward,
-- trust score, dan notifikasi — cukup untuk demo end-to-end.
--
-- Catatan:
--  - Kolom user_id di anggota_koperasi & pengurus_koperasi sengaja
--    dibiarkan NULL, karena baru terisi setelah user benar-benar
--    registrasi lewat Supabase Auth (auth.users tidak diisi manual
--    di sini). Untuk keperluan testing RLS, update manual kolom ini
--    dengan auth.uid() akun test kalian setelah signup.
--  - Semua UUID pada tabel native (voting, forum, event, badge,
--    mission, reward) memakai literal tetap supaya mudah ditelusuri
--    dan dirujuk antar tabel di file ini.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. referensi_wilayah
-- ---------------------------------------------------------------------
insert into public.referensi_wilayah (kode_wilayah, provinsi, kab_kota, kecamatan, desa_kelurahan) values
('32.01.01.2001', 'Jawa Barat', 'Kabupaten Bogor', 'Ciawi', 'Bendungan'),
('33.05.02.2010', 'Jawa Tengah', 'Kabupaten Klaten', 'Delanggu', 'Sido Rukun'),
('35.07.03.1004', 'Jawa Timur', 'Kabupaten Malang', 'Dau', 'Mulyoagung');

-- ---------------------------------------------------------------------
-- 2. referensi_koperasi_wilayah
-- ---------------------------------------------------------------------
insert into public.referensi_koperasi_wilayah (koperasi_ref, kode_wilayah) values
('KOP-539EF09CDAAD', '32.01.01.2001'),
('KOP-7A21FF3300BC', '33.05.02.2010'),
('KOP-1D4C88AA9910', '35.07.03.1004');

-- ---------------------------------------------------------------------
-- 3. profil_koperasi
-- ---------------------------------------------------------------------
insert into public.profil_koperasi
(koperasi_ref, nama_koperasi, status_registrasi, bentuk_koperasi, kategori_usaha, nik_koperasi, alamat_lengkap, kode_pos, koordinat_dibulatkan, modal_awal, sumber_persetujuan, tentang_koperasi, pola_pengelolaan, metode_pengisian)
values
('KOP-539EF09CDAAD', 'Koperasi Merta Sari', 'Approved', 'Primer', 'Koperasi', 'NIK-KOP-0001', 'Jl. Raya Ciawi No. 12, Bendungan, Bogor', '16720', '-6.6500, 106.8300', 'Rp50.000.000', 'AHU', 'Koperasi desa yang bergerak di bidang simpan pinjam dan sembako.', 'Konvensional', 'Mandiri'),
('KOP-7A21FF3300BC', 'Koperasi Sido Makmur', 'Approved', 'Primer', 'Koperasi', 'NIK-KOP-0002', 'Jl. Delanggu Raya No. 5, Sido Rukun, Klaten', '57471', '-7.6000, 110.6800', 'Rp35.000.000', 'AHU', 'Koperasi tani yang fokus pada distribusi hasil pertanian warga.', 'Syariah', 'Dibantu Pendamping'),
('KOP-1D4C88AA9910', 'Koperasi Tani Mulyo', 'Approved', 'Primer', 'Koperasi', 'NIK-KOP-0003', 'Jl. Mulyoagung No. 8, Dau, Malang', '65151', '-7.9100, 112.5700', 'Rp42.000.000', 'AHU', 'Koperasi produksi dan pemasaran hasil pertanian desa.', 'Konvensional', 'Mandiri');

-- ---------------------------------------------------------------------
-- 4. anggota_koperasi
-- ---------------------------------------------------------------------
insert into public.anggota_koperasi
(anggota_ref, koperasi_ref, kode_wilayah, nama, nik, jenis_kelamin, status_keanggotaan, tanggal_terdaftar, file_ktp, status_akun, pekerjaan)
values
('ANG-0001', 'KOP-539EF09CDAAD', '32.01.01.2001', 'Sari Wulandari', '32************01', 'PEREMPUAN', 'Approved', '2025-03-10', 'ktp_ang_0001.jpg', 'Punya Akun', 'Pedagang'),
('ANG-0002', 'KOP-539EF09CDAAD', '32.01.01.2001', 'Budi Santoso',   '32************02', 'LAKI-LAKI', 'Approved', '2025-03-12', 'ktp_ang_0002.jpg', 'Punya Akun', 'Petani'),
('ANG-0003', 'KOP-539EF09CDAAD', '32.01.01.2001', 'Rina Marlina',   '32************03', 'PEREMPUAN', 'Approved', '2025-04-01', 'ktp_ang_0003.jpg', 'Punya Akun', 'Guru'),
('ANG-0004', 'KOP-539EF09CDAAD', '32.01.01.2001', 'Agus Prasetyo',  '32************04', 'LAKI-LAKI', 'Requested', '2026-02-15', 'ktp_ang_0004.jpg', 'Tidak Punya Akun', 'Wiraswasta'),
('ANG-0005', 'KOP-7A21FF3300BC', '33.05.02.2010', 'Dewi Anggraini', '33************05', 'PEREMPUAN', 'Approved', '2025-05-20', 'ktp_ang_0005.jpg', 'Punya Akun', 'Petani'),
('ANG-0006', 'KOP-7A21FF3300BC', '33.05.02.2010', 'Joko Susilo',    '33************06', 'LAKI-LAKI', 'Approved', '2025-06-02', 'ktp_ang_0006.jpg', 'Punya Akun', 'Buruh Tani'),
('ANG-0007', 'KOP-7A21FF3300BC', '33.05.02.2010', 'Siti Aminah',    '33************07', 'PEREMPUAN', 'Approved', '2025-06-18', 'ktp_ang_0007.jpg', 'Punya Akun', 'Pedagang'),
('ANG-0008', 'KOP-7A21FF3300BC', '33.05.02.2010', 'Hendra Wijaya',  '33************08', 'LAKI-LAKI', 'Requested', '2026-01-05', 'ktp_ang_0008.jpg', 'Tidak Punya Akun', 'Wiraswasta'),
('ANG-0009', 'KOP-1D4C88AA9910', '35.07.03.1004', 'Putu Ayu Lestari','35************09', 'PEREMPUAN', 'Approved', '2025-02-08', 'ktp_ang_0009.jpg', 'Punya Akun', 'Petani'),
('ANG-0010', 'KOP-1D4C88AA9910', '35.07.03.1004', 'Made Wirawan',   '35************10', 'LAKI-LAKI', 'Approved', '2025-02-20', 'ktp_ang_0010.jpg', 'Punya Akun', 'Peternak'),
('ANG-0011', 'KOP-1D4C88AA9910', '35.07.03.1004', 'Kadek Sri Utami','35************11', 'PEREMPUAN', 'Approved', '2025-03-15', 'ktp_ang_0011.jpg', 'Punya Akun', 'Pedagang'),
('ANG-0012', 'KOP-1D4C88AA9910', '35.07.03.1004', 'Wayan Sudarma',  '35************12', 'LAKI-LAKI', 'Requested', '2026-03-01', 'ktp_ang_0012.jpg', 'Tidak Punya Akun', 'Petani');

-- ---------------------------------------------------------------------
-- 5. simpanan_anggota  (Simpanan Pokok + Simpanan Wajib per anggota aktif)
-- ---------------------------------------------------------------------
insert into public.simpanan_anggota
(simpanan_ref, koperasi_ref, anggota_ref, periode_pembayaran, jumlah_simpanan, status, dibayar_pada)
values
('SIM-0001', 'KOP-539EF09CDAAD', 'ANG-0001', 'Simpanan Pokok',             100000, 'PAID', '2025-03-10 09:00:00'),
('SIM-0002', 'KOP-539EF09CDAAD', 'ANG-0001', 'Simpanan Wajib - Juni 2026',  50000, 'PAID', '2026-06-05 10:15:00'),
('SIM-0003', 'KOP-539EF09CDAAD', 'ANG-0002', 'Simpanan Pokok',             100000, 'PAID', '2025-03-12 09:20:00'),
('SIM-0004', 'KOP-539EF09CDAAD', 'ANG-0002', 'Simpanan Wajib - Juni 2026',  50000, 'UNPAID', null),
('SIM-0005', 'KOP-539EF09CDAAD', 'ANG-0003', 'Simpanan Pokok',             100000, 'PAID', '2025-04-01 08:45:00'),
('SIM-0006', 'KOP-539EF09CDAAD', 'ANG-0003', 'Simpanan Wajib - Juni 2026',  50000, 'PAID', '2026-06-07 14:00:00'),
('SIM-0007', 'KOP-7A21FF3300BC', 'ANG-0005', 'Simpanan Pokok',             100000, 'PAID', '2025-05-20 09:00:00'),
('SIM-0008', 'KOP-7A21FF3300BC', 'ANG-0005', 'Simpanan Wajib - Juni 2026',  50000, 'PAID', '2026-06-03 11:00:00'),
('SIM-0009', 'KOP-7A21FF3300BC', 'ANG-0006', 'Simpanan Pokok',             100000, 'PAID', '2025-06-02 09:30:00'),
('SIM-0010', 'KOP-7A21FF3300BC', 'ANG-0006', 'Simpanan Wajib - Juni 2026',  50000, 'UNPAID', null),
('SIM-0011', 'KOP-7A21FF3300BC', 'ANG-0007', 'Simpanan Pokok',             100000, 'PAID', '2025-06-18 10:00:00'),
('SIM-0012', 'KOP-1D4C88AA9910', 'ANG-0009', 'Simpanan Pokok',             100000, 'PAID', '2025-02-08 09:00:00'),
('SIM-0013', 'KOP-1D4C88AA9910', 'ANG-0009', 'Simpanan Wajib - Juni 2026',  50000, 'PAID', '2026-06-06 13:30:00'),
('SIM-0014', 'KOP-1D4C88AA9910', 'ANG-0010', 'Simpanan Pokok',             100000, 'PAID', '2025-02-20 09:00:00'),
('SIM-0015', 'KOP-1D4C88AA9910', 'ANG-0011', 'Simpanan Pokok',             100000, 'PAID', '2025-03-15 09:00:00'),
('SIM-0016', 'KOP-1D4C88AA9910', 'ANG-0011', 'Simpanan Wajib - Juni 2026',  50000, 'PAID', '2026-06-08 15:45:00');

-- ---------------------------------------------------------------------
-- 6. rat_koperasi
-- ---------------------------------------------------------------------
insert into public.rat_koperasi
(rat_sample_id, koperasi_ref, jenis_sektor_koperasi, urutan_rat, tahun_buku, tahun_rencana_kerja, tahun_rencana_anggaran, tanggal_rat, jumlah_peserta_rat, status_rat, tahap_rat, laporan_posisi_keuangan, laporan_hasil_usaha, rapb_posisi_keuangan, rapb_hasil_usaha)
values
('RAT-0001', 'KOP-539EF09CDAAD', 'Riil + USP Konvensional', '3', 2025, 2026, 2026, '2026-02-20', 28, 'Reported', '8',
  '{"total_aset": 185000000, "total_kewajiban": 45000000, "total_ekuitas": 140000000}',
  '{"pendapatan": 62000000, "beban": 38000000, "shu": 24000000}',
  '{"rencana_aset": 210000000}',
  '{"rencana_pendapatan": 75000000}'),
('RAT-0002', 'KOP-7A21FF3300BC', 'Riil + USP Syariah', '2', 2025, 2026, 2026, '2026-03-05', 22, 'Verified', '9',
  '{"total_aset": 150000000, "total_kewajiban": 30000000, "total_ekuitas": 120000000}',
  '{"pendapatan": 48000000, "beban": 30000000, "shu": 18000000}',
  '{"rencana_aset": 170000000}',
  '{"rencana_pendapatan": 55000000}'),
('RAT-0003', 'KOP-1D4C88AA9910', 'Riil', '1', 2025, 2026, 2026, '2026-01-25', 19, 'Drafted', '6',
  '{"total_aset": 95000000, "total_kewajiban": 20000000, "total_ekuitas": 75000000}',
  '{"pendapatan": 32000000, "beban": 21000000, "shu": 11000000}',
  '{"rencana_aset": 110000000}',
  '{"rencana_pendapatan": 40000000}');

-- ---------------------------------------------------------------------
-- 7. pengurus_koperasi
-- ---------------------------------------------------------------------
insert into public.pengurus_koperasi
(pengurus_ref, koperasi_ref, nama, jabatan, status, no_hp, nik, jenis_kelamin, email, alamat, kode_pos, tanggal_lahir, status_pendidikan, periode_mulai, periode_selesai, sumber_data)
values
('PGR-0001', 'KOP-539EF09CDAAD', 'Muhammad Fadli', 'Ketua', 'PENGURUS', '08******1001', '32************21', 'LAKI-LAKI', 'fa***@merta-sari.id', 'Bendungan, Ciawi, Bogor', '16720', '1985-**-**', 'S1', '2025-01-01', '2029-12-31', 'Pengesahan AHU'),
('PGR-0002', 'KOP-539EF09CDAAD', 'Yuni Kartika',   'Pengawas', 'PENGAWAS', '08******1002', '32************22', 'PEREMPUAN', 'yu***@merta-sari.id', 'Bendungan, Ciawi, Bogor', '16720', '1990-**-**', 'S1', '2025-01-01', '2029-12-31', 'Pengesahan AHU'),
('PGR-0003', 'KOP-7A21FF3300BC', 'Slamet Riyadi',  'Ketua', 'PENGURUS', '08******1003', '33************23', 'LAKI-LAKI', 'sl***@sidomakmur.id', 'Sido Rukun, Delanggu, Klaten', '57471', '1982-**-**', 'SMA', '2025-02-01', '2029-12-31', 'Pengesahan AHU'),
('PGR-0004', 'KOP-7A21FF3300BC', 'Endang Suryani', 'Pengawas', 'PENGAWAS', '08******1004', '33************24', 'PEREMPUAN', 'en***@sidomakmur.id', 'Sido Rukun, Delanggu, Klaten', '57471', '1988-**-**', 'Diploma 3', '2025-02-01', '2029-12-31', 'Pengesahan AHU'),
('PGR-0005', 'KOP-1D4C88AA9910', 'I Nyoman Gede',  'Ketua', 'PENGURUS', '08******1005', '35************25', 'LAKI-LAKI', 'ny***@tanimulyo.id', 'Mulyoagung, Dau, Malang', '65151', '1979-**-**', 'S2', '2025-01-15', '2029-12-31', 'Perubahan AHU'),
('PGR-0006', 'KOP-1D4C88AA9910', 'Ni Luh Sari',    'Pengawas', 'PENGAWAS', '08******1006', '35************26', 'PEREMPUAN', 'lu***@tanimulyo.id', 'Mulyoagung, Dau, Malang', '65151', '1991-**-**', 'S1', '2025-01-15', '2029-12-31', 'Perubahan AHU');

-- ---------------------------------------------------------------------
-- 8. referensi_dokumen_koperasi
-- ---------------------------------------------------------------------
insert into public.referensi_dokumen_koperasi (jenis_dokumen_ref, nama_dokumen) values
('DOCTYPE-AKTA', 'Akta Pendirian Koperasi'),
('DOCTYPE-NIB', 'Nomor Induk Berusaha (NIB)'),
('DOCTYPE-SKKEMENKUMHAM', 'SK Pengesahan Kemenkumham');

-- ---------------------------------------------------------------------
-- 9. dokumen_koperasi
-- ---------------------------------------------------------------------
insert into public.dokumen_koperasi
(dokumen_ref, koperasi_ref, jenis_dokumen_ref, nomor, tanggal_berlaku, tanggal_kadaluarsa, alamat_pada_dokumen, unggahan_dokumen)
values
('DOK-0001', 'KOP-539EF09CDAAD', 'DOCTYPE-AKTA', 'AKTA/2024/00123', '2024-01-10', null, 'Jl. Raya Ciawi No. 12, Bendungan, Bogor', 'akta_kop1.pdf'),
('DOK-0002', 'KOP-539EF09CDAAD', 'DOCTYPE-NIB',  'NIB-9120012345678', '2024-01-15', '2029-01-15', 'Jl. Raya Ciawi No. 12, Bendungan, Bogor', 'nib_kop1.pdf'),
('DOK-0003', 'KOP-7A21FF3300BC', 'DOCTYPE-AKTA', 'AKTA/2024/00456', '2024-02-20', null, 'Jl. Delanggu Raya No. 5, Sido Rukun, Klaten', 'akta_kop2.pdf'),
('DOK-0004', 'KOP-7A21FF3300BC', 'DOCTYPE-NIB',  'NIB-9120045678901', '2024-02-25', '2029-02-25', 'Jl. Delanggu Raya No. 5, Sido Rukun, Klaten', 'nib_kop2.pdf'),
('DOK-0005', 'KOP-1D4C88AA9910', 'DOCTYPE-AKTA', 'AKTA/2024/00789', '2024-03-05', null, 'Jl. Mulyoagung No. 8, Dau, Malang', 'akta_kop3.pdf'),
('DOK-0006', 'KOP-1D4C88AA9910', 'DOCTYPE-SKKEMENKUMHAM', 'SK-AHU-2024-0789', '2024-03-10', null, 'Jl. Mulyoagung No. 8, Dau, Malang', 'sk_kop3.pdf');

-- ---------------------------------------------------------------------
-- 10. voting_polling
-- ---------------------------------------------------------------------
insert into public.voting_polling
(voting_id, koperasi_ref, rat_sample_id, dibuat_oleh, judul, deskripsi, tipe, tanggal_mulai, tanggal_selesai, status)
values
('a0000000-0000-0000-0000-000000000001', 'KOP-539EF09CDAAD', 'RAT-0001', 'PGR-0001', 'Persetujuan Laporan Hasil Usaha 2025', 'Voting persetujuan laporan hasil usaha dan pembagian SHU tahun buku 2025.', 'VOTING_RAT', '2026-06-01 08:00:00', '2026-06-10 23:59:00', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000002', 'KOP-539EF09CDAAD', null, 'PGR-0001', 'Polling Prioritas Pengembangan Gerai', 'Menjaring aspirasi anggota soal prioritas pengembangan gerai koperasi tahun ini.', 'POLLING', '2026-06-05 08:00:00', '2026-06-20 23:59:00', 'ACTIVE'),
('a0000000-0000-0000-0000-000000000003', 'KOP-7A21FF3300BC', 'RAT-0002', 'PGR-0003', 'Persetujuan RAPB 2026', 'Voting persetujuan rencana anggaran pendapatan dan belanja tahun 2026.', 'VOTING_RAT', '2026-06-01 08:00:00', '2026-06-08 23:59:00', 'CLOSED'),
('a0000000-0000-0000-0000-000000000004', 'KOP-1D4C88AA9910', null, 'PGR-0005', 'Polling Jadwal Pelatihan Anggota', 'Pemilihan jadwal pelatihan pengelolaan hasil panen untuk anggota.', 'POLLING', '2026-06-15 08:00:00', '2026-06-25 23:59:00', 'DRAFT');

-- ---------------------------------------------------------------------
-- 11. voting_opsi
-- ---------------------------------------------------------------------
insert into public.voting_opsi (opsi_id, voting_id, opsi_text, urutan) values
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'Setuju', 1),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'Tidak Setuju', 2),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'Abstain', 3),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'Renovasi Gerai Lama', 1),
('b0000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000002', 'Buka Gerai Baru', 2),
('b0000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000002', 'Fokus Pelatihan Dulu', 3),
('b0000000-0000-0000-0000-000000000007', 'a0000000-0000-0000-0000-000000000003', 'Setuju', 1),
('b0000000-0000-0000-0000-000000000008', 'a0000000-0000-0000-0000-000000000003', 'Tidak Setuju', 2),
('b0000000-0000-0000-0000-000000000009', 'a0000000-0000-0000-0000-000000000004', 'Minggu ke-3 Juli', 1),
('b0000000-0000-0000-0000-000000000010', 'a0000000-0000-0000-0000-000000000004', 'Minggu ke-4 Juli', 2);

-- ---------------------------------------------------------------------
-- 12. voting_jawaban
-- ---------------------------------------------------------------------
insert into public.voting_jawaban (voting_id, opsi_id, anggota_ref) values
('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'ANG-0001'),
('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'ANG-0002'),
('a0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000002', 'ANG-0003'),
('a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000005', 'ANG-0001'),
('a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 'ANG-0002'),
('a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000007', 'ANG-0005'),
('a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000007', 'ANG-0006'),
('a0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000008', 'ANG-0007');

-- ---------------------------------------------------------------------
-- 13. forum_post
-- ---------------------------------------------------------------------
insert into public.forum_post (post_id, koperasi_ref, anggota_ref, pengurus_ref, judul, konten, tipe, status) values
('c0000000-0000-0000-0000-000000000001', 'KOP-539EF09CDAAD', null, 'PGR-0001', 'RAT 2026 akan dilaksanakan bulan depan', 'Pengurus mengundang seluruh anggota untuk hadir pada RAT tahun buku 2025 yang akan diselenggarakan bulan depan.', 'PENGUMUMAN', 'PUBLISHED'),
('c0000000-0000-0000-0000-000000000002', 'KOP-539EF09CDAAD', 'ANG-0001', null, 'Usul jam operasional gerai diperpanjang', 'Menurut saya jam operasional gerai bisa diperpanjang sampai jam 8 malam supaya lebih banyak warga yang bisa belanja.', 'ASPIRASI', 'PUBLISHED'),
('c0000000-0000-0000-0000-000000000003', 'KOP-7A21FF3300BC', 'ANG-0005', null, 'Diskusi harga gabah musim ini', 'Ada yang tahu update harga gabah minggu ini? Mau bandingkan sebelum jual ke koperasi.', 'DISKUSI', 'PUBLISHED'),
('c0000000-0000-0000-0000-000000000004', 'KOP-7A21FF3300BC', null, 'PGR-0003', 'SHU tahun 2025 sudah bisa dicek', 'SHU tahun buku 2025 sudah bisa dicek masing-masing anggota di menu Transparansi.', 'PENGUMUMAN', 'PUBLISHED'),
('c0000000-0000-0000-0000-000000000005', 'KOP-1D4C88AA9910', 'ANG-0009', null, 'Terima kasih pelatihan kemarin', 'Pelatihan pengolahan hasil panen kemarin sangat membantu, semoga rutin diadakan lagi.', 'DISKUSI', 'PUBLISHED'),
('c0000000-0000-0000-0000-000000000006', 'KOP-1D4C88AA9910', null, 'PGR-0005', 'Berita: Koperasi raih penghargaan desa digital', 'Koperasi Tani Mulyo meraih penghargaan sebagai koperasi desa dengan partisipasi anggota terbaik se-kecamatan.', 'BERITA', 'PUBLISHED');

-- ---------------------------------------------------------------------
-- 14. forum_komentar
-- ---------------------------------------------------------------------
insert into public.forum_komentar (post_id, anggota_ref, pengurus_ref, konten) values
('c0000000-0000-0000-0000-000000000001', 'ANG-0002', null, 'Siap, ditunggu jadwal pastinya ya pak.'),
('c0000000-0000-0000-0000-000000000002', null, 'PGR-0001', 'Terima kasih usulannya, akan kami bahas di rapat pengurus.'),
('c0000000-0000-0000-0000-000000000003', 'ANG-0006', null, 'Kemarin di pasar sekitar Rp6.200/kg gabah kering panen.'),
('c0000000-0000-0000-0000-000000000004', 'ANG-0005', null, 'Mantap, terima kasih infonya!'),
('c0000000-0000-0000-0000-000000000005', null, 'PGR-0005', 'Sama-sama, bulan depan ada sesi lanjutan ya.'),
('c0000000-0000-0000-0000-000000000006', 'ANG-0010', null, 'Bangga jadi anggota koperasi ini!');

-- ---------------------------------------------------------------------
-- 15. event_koperasi
-- ---------------------------------------------------------------------
insert into public.event_koperasi (event_id, koperasi_ref, dibuat_oleh, judul, deskripsi, lokasi, tanggal_mulai, tanggal_selesai, kuota, status) values
('d0000000-0000-0000-0000-000000000001', 'KOP-539EF09CDAAD', 'PGR-0001', 'RAT Tahun Buku 2025', 'Rapat Anggota Tahunan pelaporan tahun buku 2025.', 'Balai Desa Bendungan', '2026-07-20 09:00:00', '2026-07-20 13:00:00', 100, 'UPCOMING'),
('d0000000-0000-0000-0000-000000000002', 'KOP-539EF09CDAAD', 'PGR-0001', 'Pelatihan Digital Marketing UMKM', 'Pelatihan pemasaran digital untuk anggota pelaku UMKM.', 'Kantor Koperasi Merta Sari', '2026-06-25 13:00:00', '2026-06-25 16:00:00', 40, 'COMPLETED'),
('d0000000-0000-0000-0000-000000000003', 'KOP-7A21FF3300BC', 'PGR-0003', 'Gotong Royong Perbaikan Gudang', 'Kegiatan gotong royong perbaikan gudang penyimpanan hasil panen.', 'Gudang Koperasi Sido Makmur', '2026-07-05 07:00:00', '2026-07-05 11:00:00', 30, 'COMPLETED'),
('d0000000-0000-0000-0000-000000000004', 'KOP-7A21FF3300BC', 'PGR-0003', 'RAT Tahun Buku 2025', 'Rapat Anggota Tahunan pelaporan tahun buku 2025.', 'Balai Desa Sido Rukun', '2026-07-22 09:00:00', '2026-07-22 13:00:00', 80, 'UPCOMING'),
('d0000000-0000-0000-0000-000000000005', 'KOP-1D4C88AA9910', 'PGR-0005', 'Pelatihan Pengolahan Hasil Panen', 'Pelatihan pengolahan pasca panen untuk meningkatkan nilai jual.', 'Balai Desa Mulyoagung', '2026-06-15 09:00:00', '2026-06-15 12:00:00', 35, 'COMPLETED'),
('d0000000-0000-0000-0000-000000000006', 'KOP-1D4C88AA9910', 'PGR-0005', 'RAT Tahun Buku 2025', 'Rapat Anggota Tahunan pelaporan tahun buku 2025.', 'Balai Desa Mulyoagung', '2026-07-28 09:00:00', '2026-07-28 13:00:00', 60, 'UPCOMING');

-- ---------------------------------------------------------------------
-- 16. event_peserta
-- ---------------------------------------------------------------------
insert into public.event_peserta (event_id, anggota_ref, status_pendaftaran, checked_in_pada) values
('d0000000-0000-0000-0000-000000000001', 'ANG-0001', 'REGISTERED', null),
('d0000000-0000-0000-0000-000000000001', 'ANG-0002', 'REGISTERED', null),
('d0000000-0000-0000-0000-000000000002', 'ANG-0001', 'ATTENDED', '2026-06-25 13:05:00'),
('d0000000-0000-0000-0000-000000000002', 'ANG-0003', 'ATTENDED', '2026-06-25 13:10:00'),
('d0000000-0000-0000-0000-000000000003', 'ANG-0005', 'ATTENDED', '2026-07-05 07:10:00'),
('d0000000-0000-0000-0000-000000000003', 'ANG-0006', 'ATTENDED', '2026-07-05 07:05:00'),
('d0000000-0000-0000-0000-000000000004', 'ANG-0005', 'REGISTERED', null),
('d0000000-0000-0000-0000-000000000005', 'ANG-0009', 'ATTENDED', '2026-06-15 09:05:00'),
('d0000000-0000-0000-0000-000000000005', 'ANG-0010', 'ATTENDED', '2026-06-15 09:00:00'),
('d0000000-0000-0000-0000-000000000006', 'ANG-0009', 'REGISTERED', null);

-- ---------------------------------------------------------------------
-- 17. gamifikasi_badge
-- ---------------------------------------------------------------------
insert into public.gamifikasi_badge (badge_id, nama_badge, deskripsi, urutan_level) values
('50000000-0000-0000-0000-000000000001', 'New Member', 'Badge default saat anggota baru bergabung.', 1),
('50000000-0000-0000-0000-000000000002', 'Bronze', 'Diperoleh setelah aktif login dan bertransaksi rutin.', 2),
('50000000-0000-0000-0000-000000000003', 'Silver', 'Diperoleh setelah aktif voting dan ikut event.', 3),
('50000000-0000-0000-0000-000000000004', 'Gold', 'Diperoleh anggota dengan partisipasi tinggi secara konsisten.', 4),
('50000000-0000-0000-0000-000000000005', 'Village Champion', 'Level tertinggi untuk anggota paling aktif di koperasinya.', 5);

-- ---------------------------------------------------------------------
-- 18. gamifikasi_mission
-- ---------------------------------------------------------------------
insert into public.gamifikasi_mission (mission_id, nama_mission, deskripsi, tipe, target_value, poin_reward, badge_id, status) values
('60000000-0000-0000-0000-000000000001', 'Login 7 Hari Berturut-turut', 'Buka aplikasi Kopita selama 7 hari berturut-turut.', 'LOGIN_STREAK', 7, 100, '50000000-0000-0000-0000-000000000002', 'ACTIVE'),
('60000000-0000-0000-0000-000000000002', 'Ikut Voting Pertama', 'Berpartisipasi dalam voting/polling koperasi.', 'VOTING', 1, 50, null, 'ACTIVE'),
('60000000-0000-0000-0000-000000000003', 'Hadir di Event Koperasi', 'Menghadiri minimal 1 event koperasi.', 'EVENT', 1, 75, '50000000-0000-0000-0000-000000000003', 'ACTIVE'),
('60000000-0000-0000-0000-000000000004', 'Aktif di Forum', 'Membuat minimal 3 post atau komentar di forum komunitas.', 'FORUM_POST', 3, 40, null, 'ACTIVE'),
('60000000-0000-0000-0000-000000000005', 'Transaksi Simpanan Pertama', 'Menyelesaikan pembayaran simpanan wajib pertama.', 'TRANSAKSI', 1, 30, null, 'ACTIVE');

-- ---------------------------------------------------------------------
-- 19. anggota_mission_progress
-- ---------------------------------------------------------------------
insert into public.anggota_mission_progress (anggota_ref, mission_id, progress_value, status, completed_pada) values
('ANG-0001', '60000000-0000-0000-0000-000000000001', 7, 'CLAIMED', '2026-06-01 08:00:00'),
('ANG-0001', '60000000-0000-0000-0000-000000000002', 1, 'CLAIMED', '2026-06-05 10:00:00'),
('ANG-0001', '60000000-0000-0000-0000-000000000003', 1, 'CLAIMED', '2026-06-25 16:00:00'),
('ANG-0002', '60000000-0000-0000-0000-000000000001', 4, 'IN_PROGRESS', null),
('ANG-0002', '60000000-0000-0000-0000-000000000002', 1, 'CLAIMED', '2026-06-05 10:05:00'),
('ANG-0003', '60000000-0000-0000-0000-000000000003', 1, 'CLAIMED', '2026-06-25 16:00:00'),
('ANG-0005', '60000000-0000-0000-0000-000000000002', 1, 'CLAIMED', '2026-06-02 09:00:00'),
('ANG-0005', '60000000-0000-0000-0000-000000000003', 1, 'CLAIMED', '2026-07-05 07:10:00'),
('ANG-0006', '60000000-0000-0000-0000-000000000003', 1, 'CLAIMED', '2026-07-05 07:05:00'),
('ANG-0009', '60000000-0000-0000-0000-000000000003', 1, 'CLAIMED', '2026-06-15 09:05:00');

-- ---------------------------------------------------------------------
-- 20. anggota_badge
-- ---------------------------------------------------------------------
insert into public.anggota_badge (anggota_ref, badge_id, diperoleh_pada) values
('ANG-0001', '50000000-0000-0000-0000-000000000001', '2025-03-10 09:00:00'),
('ANG-0001', '50000000-0000-0000-0000-000000000002', '2026-06-01 08:00:00'),
('ANG-0001', '50000000-0000-0000-0000-000000000003', '2026-06-25 16:00:00'),
('ANG-0002', '50000000-0000-0000-0000-000000000001', '2025-03-12 09:20:00'),
('ANG-0003', '50000000-0000-0000-0000-000000000001', '2025-04-01 08:45:00'),
('ANG-0005', '50000000-0000-0000-0000-000000000001', '2025-05-20 09:00:00'),
('ANG-0005', '50000000-0000-0000-0000-000000000003', '2026-07-05 07:10:00'),
('ANG-0009', '50000000-0000-0000-0000-000000000001', '2025-02-08 09:00:00');

-- ---------------------------------------------------------------------
-- 21. anggota_poin_log
-- ---------------------------------------------------------------------
insert into public.anggota_poin_log (anggota_ref, jumlah_poin, sumber, referensi_id, keterangan) values
('ANG-0001', 100, 'MISSION', '60000000-0000-0000-0000-000000000001', 'Klaim mission Login 7 Hari'),
('ANG-0001', 50,  'MISSION', '60000000-0000-0000-0000-000000000002', 'Klaim mission Ikut Voting Pertama'),
('ANG-0001', 75,  'MISSION', '60000000-0000-0000-0000-000000000003', 'Klaim mission Hadir di Event'),
('ANG-0001', -80, 'REDEEM_REWARD', null, 'Tukar voucher UMKM'),
('ANG-0002', 50,  'MISSION', '60000000-0000-0000-0000-000000000002', 'Klaim mission Ikut Voting Pertama'),
('ANG-0003', 75,  'MISSION', '60000000-0000-0000-0000-000000000003', 'Klaim mission Hadir di Event'),
('ANG-0005', 50,  'MISSION', '60000000-0000-0000-0000-000000000002', 'Klaim mission Ikut Voting Pertama'),
('ANG-0005', 75,  'MISSION', '60000000-0000-0000-0000-000000000003', 'Klaim mission Hadir di Event'),
('ANG-0005', -60, 'REDEEM_REWARD', null, 'Tukar merchandise koperasi'),
('ANG-0006', 75,  'MISSION', '60000000-0000-0000-0000-000000000003', 'Klaim mission Hadir di Event'),
('ANG-0009', 75,  'MISSION', '60000000-0000-0000-0000-000000000003', 'Klaim mission Hadir di Event'),
('ANG-0009', 20,  'FORUM_POST', 'c0000000-0000-0000-0000-000000000005', 'Post diskusi di forum'),
('ANG-0010', 15,  'EVENT', 'd0000000-0000-0000-0000-000000000005', 'Bonus kehadiran event'),
('ANG-0001', 10,  'FORUM_POST', 'c0000000-0000-0000-0000-000000000002', 'Post aspirasi di forum'),
('ANG-0002', -20, 'ADJUSTMENT', null, 'Koreksi poin duplikat oleh pengurus');

-- ---------------------------------------------------------------------
-- 22. reward_katalog
-- ---------------------------------------------------------------------
insert into public.reward_katalog (reward_id, koperasi_ref, nama_reward, deskripsi, tipe, poin_dibutuhkan, stok, status) values
('70000000-0000-0000-0000-000000000001', 'KOP-539EF09CDAAD', 'Voucher Belanja UMKM Rp50.000', 'Voucher belanja di gerai UMKM mitra koperasi.', 'VOUCHER', 80, 50, 'ACTIVE'),
('70000000-0000-0000-0000-000000000002', 'KOP-539EF09CDAAD', 'Merchandise Tumbler Kopita', 'Tumbler eksklusif dengan logo Kopita.', 'MERCHANDISE', 60, 30, 'ACTIVE'),
('70000000-0000-0000-0000-000000000003', 'KOP-7A21FF3300BC', 'Voucher Pupuk Bersubsidi', 'Potongan harga pembelian pupuk di koperasi.', 'VOUCHER', 100, 20, 'ACTIVE'),
('70000000-0000-0000-0000-000000000004', 'KOP-7A21FF3300BC', 'Merchandise Topi Tani', 'Topi lapangan untuk anggota aktif.', 'MERCHANDISE', 60, 25, 'ACTIVE'),
('70000000-0000-0000-0000-000000000005', null, 'Benefit Bebas Biaya Admin 1 Bulan', 'Bebas biaya administrasi simpanan selama 1 bulan.', 'BENEFIT', 150, null, 'ACTIVE');

-- ---------------------------------------------------------------------
-- 23. reward_penukaran
-- ---------------------------------------------------------------------
insert into public.reward_penukaran (reward_id, anggota_ref, poin_digunakan, status, diproses_pada) values
('70000000-0000-0000-0000-000000000001', 'ANG-0001', 80, 'DELIVERED', '2026-06-15 10:00:00'),
('70000000-0000-0000-0000-000000000004', 'ANG-0005', 60, 'DELIVERED', '2026-07-01 09:30:00'),
('70000000-0000-0000-0000-000000000002', 'ANG-0002', 60, 'PENDING', null),
('70000000-0000-0000-0000-000000000003', 'ANG-0006', 100, 'APPROVED', '2026-07-08 11:00:00'),
('70000000-0000-0000-0000-000000000005', 'ANG-0009', 150, 'REJECTED', '2026-07-02 08:00:00');

-- ---------------------------------------------------------------------
-- 24. anggota_trust_score
-- ---------------------------------------------------------------------
insert into public.anggota_trust_score (anggota_ref, skor, periode, keterangan) values
('ANG-0001', 92, '2026-07-01', 'Aktif voting, event, dan forum'),
('ANG-0002', 68, '2026-07-01', 'Aktif voting, simpanan wajib tertunda'),
('ANG-0003', 74, '2026-07-01', 'Aktif event, jarang forum'),
('ANG-0004', 40, '2026-07-01', 'Anggota baru, belum banyak aktivitas'),
('ANG-0005', 88, '2026-07-01', 'Aktif di semua fitur'),
('ANG-0006', 65, '2026-07-01', 'Aktif event, simpanan wajib tertunda'),
('ANG-0007', 55, '2026-07-01', 'Aktivitas cukup rendah'),
('ANG-0008', 35, '2026-07-01', 'Anggota baru, belum verifikasi akun'),
('ANG-0009', 90, '2026-07-01', 'Aktif forum dan event'),
('ANG-0010', 72, '2026-07-01', 'Aktif event'),
('ANG-0011', 60, '2026-07-01', 'Aktivitas cukup'),
('ANG-0012', 38, '2026-07-01', 'Anggota baru, belum verifikasi akun');

-- ---------------------------------------------------------------------
-- 25. notifikasi
-- ---------------------------------------------------------------------
insert into public.notifikasi (koperasi_ref, anggota_ref, pengurus_ref, target_role, judul, pesan, tipe, referensi_id, is_read) values
('KOP-539EF09CDAAD', 'ANG-0001', null, 'ANGGOTA', 'Voting RAT dibuka', 'Voting persetujuan laporan hasil usaha 2025 sudah dibuka, yuk ikut berpartisipasi.', 'VOTING', 'a0000000-0000-0000-0000-000000000001', false),
('KOP-539EF09CDAAD', 'ANG-0002', null, 'ANGGOTA', 'RAT minggu depan', 'RAT Tahun Buku 2025 akan dilaksanakan 20 Juli 2026 di Balai Desa Bendungan.', 'RAT', 'd0000000-0000-0000-0000-000000000001', false),
('KOP-539EF09CDAAD', 'ANG-0001', null, 'ANGGOTA', 'SHU sudah bisa dicek', 'Estimasi SHU tahun buku 2025 kamu sudah bisa dilihat di menu Transparansi.', 'SHU', 'RAT-0001', true),
('KOP-539EF09CDAAD', null, 'PGR-0001', 'PENGURUS', 'Ada anggota baru menunggu approval', 'Agus Prasetyo mendaftar sebagai anggota baru dan menunggu persetujuan.', 'PENGUMUMAN', 'ANG-0004', false),
('KOP-7A21FF3300BC', 'ANG-0005', null, 'ANGGOTA', 'Reward berhasil ditukar', 'Penukaran Merchandise Topi Tani kamu sudah diproses dan siap diambil.', 'REWARD', '70000000-0000-0000-0000-000000000004', true),
('KOP-7A21FF3300BC', 'ANG-0006', null, 'ANGGOTA', 'Simpanan wajib belum dibayar', 'Simpanan wajib bulan Juni 2026 kamu belum dibayarkan.', 'SIMPANAN', 'SIM-0010', false),
('KOP-7A21FF3300BC', null, null, 'ALL', 'RAT Tahun Buku 2025 diumumkan', 'RAT Tahun Buku 2025 akan dilaksanakan 22 Juli 2026 di Balai Desa Sido Rukun.', 'RAT', 'd0000000-0000-0000-0000-000000000004', false),
('KOP-1D4C88AA9910', 'ANG-0009', null, 'ANGGOTA', 'Terima kasih sudah hadir', 'Terima kasih sudah hadir di Pelatihan Pengolahan Hasil Panen.', 'EVENT', 'd0000000-0000-0000-0000-000000000005', true),
('KOP-1D4C88AA9910', 'ANG-0012', null, 'ANGGOTA', 'Lengkapi data pendaftaran', 'Pendaftaran keanggotaan kamu masih menunggu verifikasi KTP.', 'PENGUMUMAN', 'ANG-0012', false),
('KOP-1D4C88AA9910', null, 'PGR-0005', 'PENGURUS', 'Polling jadwal pelatihan draft', 'Polling jadwal pelatihan anggota masih berstatus draft, segera aktifkan.', 'VOTING', 'a0000000-0000-0000-0000-000000000004', false);

commit;

