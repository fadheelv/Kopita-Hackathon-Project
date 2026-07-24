-- =====================================================================
-- KOPITA — DATABASE SCHEMA (SUPABASE / POSTGRESQL)
-- =====================================================================
-- Disusun berdasarkan:
--  1. metadata_database_hackathon_final.xlsx (tab Metadata & Relasi)
--     -> diambil subset "lean" yang benar-benar dipakai di struktur web
--        Kopita: profil, anggota, simpanan, RAT, pengurus, wilayah, dokumen
--  2. Struktur_Web_Kopita.pdf
--     -> fitur engagement (Voting/e-RAT, Forum, Event, Gamification,
--        Reward, Notification) belum ada tabelnya di source data, jadi
--        dibuatkan tabel baru khusus untuk Kopita (native app tables).
--
-- Konvensi:
--  - Tabel dari metadata excel: PK berupa text (mengikuti format ref
--    aslinya, misal "KOP-539EF09CDAAD"), sesuai relasi di tab Relasi.
--  - Tabel baru (native Kopita): PK berupa uuid (gen_random_uuid()).
--  - Semua tabel diberi Row Level Security (RLS) aktif + policy dasar.
--    Policy dasar ini adalah STARTER — silakan disesuaikan lagi dengan
--    role & auth flow final kalian (anggota vs pengurus/admin).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. EXTENSIONS
-- ---------------------------------------------------------------------
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- =====================================================================
-- BAGIAN 1 — DATA KOPERASI (SUBSET LEAN DARI METADATA EXCEL)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1.1 referensi_wilayah  (PK: kode_wilayah)
-- ---------------------------------------------------------------------
create table public.referensi_wilayah (
  kode_wilayah      text primary key,
  provinsi          text,
  kab_kota          text,
  kecamatan         text,
  desa_kelurahan    text,
  dibuat_pada       timestamp without time zone default now(),
  diperbarui_pada   timestamp without time zone default now()
);
comment on table public.referensi_wilayah is 'Master data hierarki wilayah administrasi (provinsi - kab/kota - kecamatan - desa/kelurahan).';

-- ---------------------------------------------------------------------
-- 1.2 referensi_koperasi_wilayah  (PK: koperasi_ref) — junction koperasi <-> wilayah
-- ---------------------------------------------------------------------
create table public.referensi_koperasi_wilayah (
  koperasi_ref      text primary key,
  kode_wilayah      text references public.referensi_wilayah(kode_wilayah),
  dibuat_pada       timestamp without time zone default now(),
  diperbarui_pada   timestamp without time zone default now()
);
comment on table public.referensi_koperasi_wilayah is 'Tabel master koperasi_ref yang menjadi acuan (parent) bagi seluruh tabel lain yang memakai koperasi_ref, sekaligus menghubungkan koperasi ke wilayahnya.';

-- ---------------------------------------------------------------------
-- 1.3 profil_koperasi  (PK: koperasi_ref) — dipakai di "My Cooperative"
-- ---------------------------------------------------------------------
create table public.profil_koperasi (
  koperasi_ref          text primary key references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  nama_koperasi         text,
  status_registrasi     text,
  bentuk_koperasi       text,
  kategori_usaha        text,
  nik_koperasi          text,
  alamat_lengkap        text,
  kode_pos              text,
  koordinat_dibulatkan  text,
  modal_awal            text,
  sumber_persetujuan    text,
  tentang_koperasi      text,
  pola_pengelolaan      text,
  metode_pengisian      text,
  dibuat_pada           timestamp without time zone default now(),
  diperbarui_pada       timestamp without time zone default now()
);
comment on table public.profil_koperasi is 'Profil koperasi: dipakai untuk halaman About/My Cooperative & Cooperative Health card di Dashboard.';

-- ---------------------------------------------------------------------
-- 1.4 anggota_koperasi  (PK: anggota_ref) — Digital Membership
-- ---------------------------------------------------------------------
create table public.anggota_koperasi (
  anggota_ref           text primary key,
  koperasi_ref          text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  kode_wilayah          text references public.referensi_wilayah(kode_wilayah),
  user_id               uuid unique references auth.users(id) on delete set null, -- link ke akun login Supabase Auth
  nama                  text,
  nik                   text,
  jenis_kelamin         text,
  status_keanggotaan    text,        -- Approved; Requested
  tanggal_terdaftar     date,
  file_ktp              text,        -- referensi Supabase Storage (e-KYC)
  status_akun           text,        -- Tidak Punya Akun; Punya Akun
  pekerjaan             text,
  dibuat_pada           timestamp without time zone default now(),
  diperbarui_pada       timestamp without time zone default now()
);
comment on table public.anggota_koperasi is 'Anggota koperasi — dasar dari fitur Digital Membership (registrasi, e-KYC, approval, member card).';

-- ---------------------------------------------------------------------
-- 1.5 simpanan_anggota  (PK: simpanan_ref) — Transparency Dashboard
-- ---------------------------------------------------------------------
create table public.simpanan_anggota (
  simpanan_ref         text primary key,
  koperasi_ref         text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  anggota_ref          text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  periode_pembayaran   text,          -- Simpanan Pokok; Simpanan Wajib - <bulan tahun>
  jumlah_simpanan      numeric,
  status                text,         -- UNPAID; PAID
  dibuat_pada          timestamp without time zone default now(),
  dibayar_pada         timestamp without time zone
);
comment on table public.simpanan_anggota is 'Riwayat simpanan anggota (pokok/wajib) — sumber data untuk Saldo Simpanan & histori transaksi di Transparency Dashboard.';

-- ---------------------------------------------------------------------
-- 1.6 rat_koperasi  (PK: rat_sample_id) — sumber data e-RAT & SHU
-- ---------------------------------------------------------------------
create table public.rat_koperasi (
  rat_sample_id            text primary key,
  koperasi_ref             text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  jenis_sektor_koperasi    text,
  urutan_rat               text,
  tahun_buku               smallint,
  tahun_rencana_kerja      smallint,
  tahun_rencana_anggaran   smallint,
  tanggal_rat              date,
  jumlah_peserta_rat       integer,
  status_rat               text,      -- Verified; Reported; Drafted; Rejected
  tahap_rat                text,
  laporan_posisi_keuangan  jsonb,
  laporan_hasil_usaha      jsonb,     -- termasuk basis perhitungan SHU
  rapb_posisi_keuangan     jsonb,
  rapb_hasil_usaha         jsonb,
  dibuat_pada              timestamp without time zone default now(),
  diperbarui_pada          timestamp without time zone default now()
);
comment on table public.rat_koperasi is 'Pelaksanaan RAT per tahun buku, termasuk laporan keuangan & estimasi SHU. Menjadi konteks/induk untuk sesi voting di tabel voting_polling.';

-- ---------------------------------------------------------------------
-- 1.7 pengurus_koperasi  (PK: pengurus_ref) — role Pengurus/Admin
-- ---------------------------------------------------------------------
create table public.pengurus_koperasi (
  pengurus_ref       text primary key,
  koperasi_ref       text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  user_id            uuid unique references auth.users(id) on delete set null, -- link ke akun login (role admin)
  nama               text,
  jabatan            text,
  status             text,           -- PENGURUS; PENGAWAS
  no_hp              text,
  nik                text,
  jenis_kelamin      text,
  foto_profil        text,
  email              text,
  alamat             text,
  kode_pos           text,
  tanggal_lahir      text,
  status_pendidikan  text,
  periode_mulai      text,
  periode_selesai    date,
  file_ktp           text,
  sumber_data        text,
  dibuat_pada        timestamp without time zone default now(),
  diperbarui_pada    timestamp without time zone default now()
);
comment on table public.pengurus_koperasi is 'Pengurus/Pengawas koperasi — role admin yang mengakses Analytics Dashboard, Members, Transactions, Reports, Settings.';

-- ---------------------------------------------------------------------
-- 1.8 referensi_dokumen_koperasi  (PK: jenis_dokumen_ref)
-- ---------------------------------------------------------------------
create table public.referensi_dokumen_koperasi (
  jenis_dokumen_ref  text primary key,
  nama_dokumen       text,
  dibuat_pada        timestamp without time zone default now(),
  diperbarui_pada    timestamp without time zone default now()
);
comment on table public.referensi_dokumen_koperasi is 'Master jenis dokumen legal koperasi (mis. Akta, NIB, SK Pengesahan).';

-- ---------------------------------------------------------------------
-- 1.9 dokumen_koperasi  (PK: dokumen_ref) — laporan/legalitas koperasi
-- ---------------------------------------------------------------------
create table public.dokumen_koperasi (
  dokumen_ref            text primary key,
  koperasi_ref           text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  jenis_dokumen_ref      text not null references public.referensi_dokumen_koperasi(jenis_dokumen_ref),
  nomor                  text,
  tanggal_berlaku        date,
  tanggal_kadaluarsa     date,
  alamat_pada_dokumen    text,
  unggahan_dokumen       text,       -- referensi Supabase Storage
  dibuat_pada            timestamp without time zone default now(),
  diperbarui_pada        timestamp without time zone default now()
);
comment on table public.dokumen_koperasi is 'Dokumen legal/laporan koperasi — mendukung transparansi (laporan koperasi) di Transparency Dashboard.';


-- =====================================================================
-- BAGIAN 2 — FITUR ENGAGEMENT KOPITA (TABEL BARU / NATIVE APP)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 2.1 VOTING & e-RAT
-- ---------------------------------------------------------------------
create table public.voting_polling (
  voting_id       uuid primary key default gen_random_uuid(),
  koperasi_ref    text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  rat_sample_id   text references public.rat_koperasi(rat_sample_id) on delete set null, -- nullable: polling biasa tidak wajib terikat RAT
  dibuat_oleh     text references public.pengurus_koperasi(pengurus_ref) on delete set null,
  judul           text not null,
  deskripsi       text,
  tipe            text not null default 'POLLING' check (tipe in ('VOTING_RAT','POLLING')),
  tanggal_mulai   timestamp without time zone not null,
  tanggal_selesai timestamp without time zone not null,
  status          text not null default 'DRAFT' check (status in ('DRAFT','ACTIVE','CLOSED')),
  dibuat_pada     timestamp without time zone default now(),
  diperbarui_pada timestamp without time zone default now(),
  constraint chk_voting_periode check (tanggal_selesai > tanggal_mulai)
);
comment on table public.voting_polling is 'Sesi e-RAT voting / polling yang dibuat pengurus.';

create table public.voting_opsi (
  opsi_id      uuid primary key default gen_random_uuid(),
  voting_id    uuid not null references public.voting_polling(voting_id) on delete cascade,
  opsi_text    text not null,
  urutan       smallint default 0
);
comment on table public.voting_opsi is 'Pilihan/opsi jawaban untuk satu sesi voting atau polling.';

create table public.voting_jawaban (
  jawaban_id   uuid primary key default gen_random_uuid(),
  voting_id    uuid not null references public.voting_polling(voting_id) on delete cascade,
  opsi_id      uuid not null references public.voting_opsi(opsi_id) on delete cascade,
  anggota_ref  text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  dibuat_pada  timestamp without time zone default now(),
  unique (voting_id, anggota_ref) -- 1 anggota hanya bisa vote 1x per sesi
);
comment on table public.voting_jawaban is 'Jawaban/suara anggota pada suatu sesi voting/polling; hasil realtime dihitung dari sini.';

-- ---------------------------------------------------------------------
-- 2.2 COMMUNITY FORUM
-- ---------------------------------------------------------------------
create table public.forum_post (
  post_id         uuid primary key default gen_random_uuid(),
  koperasi_ref    text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  anggota_ref     text references public.anggota_koperasi(anggota_ref) on delete set null,
  pengurus_ref    text references public.pengurus_koperasi(pengurus_ref) on delete set null,
  judul           text,
  konten          text not null,
  tipe            text not null default 'DISKUSI' check (tipe in ('DISKUSI','ASPIRASI','PENGUMUMAN','BERITA')),
  status          text not null default 'PUBLISHED' check (status in ('PUBLISHED','HIDDEN','ARCHIVED')),
  dibuat_pada     timestamp without time zone default now(),
  diperbarui_pada timestamp without time zone default now(),
  constraint chk_forum_author check (anggota_ref is not null or pengurus_ref is not null)
);
comment on table public.forum_post is 'Post forum komunitas: diskusi/aspirasi dari anggota, atau pengumuman/berita dari pengurus.';

create table public.forum_komentar (
  komentar_id  uuid primary key default gen_random_uuid(),
  post_id      uuid not null references public.forum_post(post_id) on delete cascade,
  anggota_ref  text references public.anggota_koperasi(anggota_ref) on delete set null,
  pengurus_ref text references public.pengurus_koperasi(pengurus_ref) on delete set null,
  konten       text not null,
  dibuat_pada  timestamp without time zone default now(),
  constraint chk_komentar_author check (anggota_ref is not null or pengurus_ref is not null)
);
comment on table public.forum_komentar is 'Komentar pada post forum.';

-- ---------------------------------------------------------------------
-- 2.3 EVENT MANAGEMENT
-- ---------------------------------------------------------------------
create table public.event_koperasi (
  event_id        uuid primary key default gen_random_uuid(),
  koperasi_ref    text not null references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  dibuat_oleh     text references public.pengurus_koperasi(pengurus_ref) on delete set null,
  judul           text not null,
  deskripsi       text,
  lokasi          text,
  tanggal_mulai   timestamp without time zone not null,
  tanggal_selesai timestamp without time zone,
  kuota           integer,
  foto_event      text,           -- referensi Supabase Storage
  status          text not null default 'UPCOMING' check (status in ('UPCOMING','ONGOING','COMPLETED','CANCELLED')),
  dibuat_pada     timestamp without time zone default now(),
  diperbarui_pada timestamp without time zone default now()
);
comment on table public.event_koperasi is 'Event/kegiatan koperasi (RAT offline, pelatihan, gotong royong, dsb).';

create table public.event_peserta (
  peserta_id          uuid primary key default gen_random_uuid(),
  event_id            uuid not null references public.event_koperasi(event_id) on delete cascade,
  anggota_ref         text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  status_pendaftaran  text not null default 'REGISTERED' check (status_pendaftaran in ('REGISTERED','ATTENDED','CANCELLED')),
  checked_in_pada     timestamp without time zone,
  dibuat_pada         timestamp without time zone default now(),
  unique (event_id, anggota_ref)
);
comment on table public.event_peserta is 'Pendaftaran & attendance anggota pada suatu event.';

-- ---------------------------------------------------------------------
-- 2.4 GAMIFICATION
-- ---------------------------------------------------------------------
create table public.gamifikasi_badge (
  badge_id     uuid primary key default gen_random_uuid(),
  nama_badge   text not null,       -- New Member, Bronze, Silver, Gold, Village Champion
  deskripsi    text,
  icon_url     text,
  urutan_level smallint default 0,  -- untuk mengurutkan Progress Journey
  dibuat_pada  timestamp without time zone default now()
);
comment on table public.gamifikasi_badge is 'Master badge/level Progress Journey (New Member -> Verified -> Active Member -> Contributor -> Village Champion).';

create table public.gamifikasi_mission (
  mission_id      uuid primary key default gen_random_uuid(),
  nama_mission    text not null,     -- Login 7 Hari, Ikut Voting, Ikut Event, Posting Forum
  deskripsi       text,
  tipe            text not null check (tipe in ('LOGIN_STREAK','VOTING','EVENT','FORUM_POST','TRANSAKSI')),
  target_value    integer not null default 1,
  poin_reward     integer not null default 0,
  badge_id        uuid references public.gamifikasi_badge(badge_id) on delete set null,
  status          text not null default 'ACTIVE' check (status in ('ACTIVE','INACTIVE')),
  dibuat_pada     timestamp without time zone default now()
);
comment on table public.gamifikasi_mission is 'Master mission untuk mendorong keaktifan anggota; menghasilkan poin & bisa memicu perolehan badge.';

create table public.anggota_mission_progress (
  progress_id     uuid primary key default gen_random_uuid(),
  anggota_ref     text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  mission_id      uuid not null references public.gamifikasi_mission(mission_id) on delete cascade,
  progress_value  integer not null default 0,
  status          text not null default 'IN_PROGRESS' check (status in ('IN_PROGRESS','COMPLETED','CLAIMED')),
  completed_pada  timestamp without time zone,
  dibuat_pada     timestamp without time zone default now(),
  unique (anggota_ref, mission_id)
);
comment on table public.anggota_mission_progress is 'Progress tiap anggota terhadap suatu mission.';

create table public.anggota_badge (
  anggota_badge_id  uuid primary key default gen_random_uuid(),
  anggota_ref       text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  badge_id          uuid not null references public.gamifikasi_badge(badge_id) on delete cascade,
  diperoleh_pada    timestamp without time zone default now(),
  unique (anggota_ref, badge_id)
);
comment on table public.anggota_badge is 'Badge yang telah diperoleh anggota.';

-- ---------------------------------------------------------------------
-- 2.5 POIN & REWARD
-- ---------------------------------------------------------------------
create table public.anggota_poin_log (
  poin_log_id   uuid primary key default gen_random_uuid(),
  anggota_ref   text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  jumlah_poin   integer not null,          -- positif = penambahan, negatif = penukaran/pengurangan
  sumber        text not null check (sumber in ('MISSION','VOTING','EVENT','FORUM_POST','REDEEM_REWARD','ADJUSTMENT')),
  referensi_id  text,                      -- id record sumber (mission_id/event_id/reward_id, dsb), disimpan sebagai text agar fleksibel
  keterangan    text,
  dibuat_pada   timestamp without time zone default now()
);
comment on table public.anggota_poin_log is 'Ledger transaksi poin anggota; saldo poin = SUM(jumlah_poin) per anggota_ref.';

create table public.reward_katalog (
  reward_id       uuid primary key default gen_random_uuid(),
  koperasi_ref    text references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade, -- nullable: reward bisa berlaku nasional/lintas koperasi
  nama_reward     text not null,
  deskripsi       text,
  tipe            text not null default 'VOUCHER' check (tipe in ('VOUCHER','MERCHANDISE','BENEFIT')),
  poin_dibutuhkan integer not null,
  stok            integer,
  foto_reward     text,
  status          text not null default 'ACTIVE' check (status in ('ACTIVE','INACTIVE')),
  dibuat_pada     timestamp without time zone default now()
);
comment on table public.reward_katalog is 'Katalog reward yang dapat ditukar anggota menggunakan poin (voucher UMKM, merchandise, benefit anggota).';

create table public.reward_penukaran (
  penukaran_id  uuid primary key default gen_random_uuid(),
  reward_id     uuid not null references public.reward_katalog(reward_id) on delete cascade,
  anggota_ref   text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  poin_digunakan integer not null,
  status        text not null default 'PENDING' check (status in ('PENDING','APPROVED','DELIVERED','REJECTED')),
  dibuat_pada   timestamp without time zone default now(),
  diproses_pada timestamp without time zone
);
comment on table public.reward_penukaran is 'Riwayat penukaran reward oleh anggota.';

-- ---------------------------------------------------------------------
-- 2.6 TRUST SCORE
-- ---------------------------------------------------------------------
create table public.anggota_trust_score (
  trust_score_id  uuid primary key default gen_random_uuid(),
  anggota_ref     text not null references public.anggota_koperasi(anggota_ref) on delete cascade,
  skor            numeric not null check (skor >= 0 and skor <= 100),
  periode         date not null default current_date,
  keterangan      text,
  dibuat_pada     timestamp without time zone default now()
);
comment on table public.anggota_trust_score is 'Histori Trust Score anggota per periode; nilai terkini = record terbaru per anggota_ref. Dipakai di Digital Member Card & Summary Card Dashboard.';

-- ---------------------------------------------------------------------
-- 2.7 NOTIFICATION CENTER
-- ---------------------------------------------------------------------
create table public.notifikasi (
  notifikasi_id  uuid primary key default gen_random_uuid(),
  koperasi_ref   text references public.referensi_koperasi_wilayah(koperasi_ref) on delete cascade,
  anggota_ref    text references public.anggota_koperasi(anggota_ref) on delete cascade, -- null = broadcast berdasarkan target_role
  pengurus_ref   text references public.pengurus_koperasi(pengurus_ref) on delete cascade,
  target_role    text not null default 'ANGGOTA' check (target_role in ('ANGGOTA','PENGURUS','ALL')),
  judul          text not null,
  pesan          text not null,
  tipe           text not null check (tipe in ('RAT','VOTING','EVENT','SHU','PENGUMUMAN','REWARD','SIMPANAN')),
  referensi_id   text,             -- id record terkait (voting_id/event_id/dsb)
  is_read        boolean not null default false,
  dibuat_pada    timestamp without time zone default now()
);
comment on table public.notifikasi is 'Notification Center: reminder RAT, voting, event, SHU, pengumuman, reward.';


-- =====================================================================
-- BAGIAN 3 — INDEX PENDUKUNG QUERY UTAMA
-- =====================================================================
create index idx_anggota_koperasi_koperasi_ref on public.anggota_koperasi (koperasi_ref);
create index idx_anggota_koperasi_user_id on public.anggota_koperasi (user_id);
create index idx_simpanan_anggota_ref on public.simpanan_anggota (anggota_ref);
create index idx_simpanan_koperasi_ref on public.simpanan_anggota (koperasi_ref);
create index idx_rat_koperasi_koperasi_ref on public.rat_koperasi (koperasi_ref);
create index idx_pengurus_koperasi_koperasi_ref on public.pengurus_koperasi (koperasi_ref);
create index idx_dokumen_koperasi_koperasi_ref on public.dokumen_koperasi (koperasi_ref);

create index idx_voting_koperasi_ref on public.voting_polling (koperasi_ref);
create index idx_voting_jawaban_voting_id on public.voting_jawaban (voting_id);
create index idx_voting_jawaban_anggota_ref on public.voting_jawaban (anggota_ref);

create index idx_forum_post_koperasi_ref on public.forum_post (koperasi_ref);
create index idx_forum_komentar_post_id on public.forum_komentar (post_id);

create index idx_event_koperasi_koperasi_ref on public.event_koperasi (koperasi_ref);
create index idx_event_peserta_event_id on public.event_peserta (event_id);
create index idx_event_peserta_anggota_ref on public.event_peserta (anggota_ref);

create index idx_mission_progress_anggota_ref on public.anggota_mission_progress (anggota_ref);
create index idx_anggota_badge_anggota_ref on public.anggota_badge (anggota_ref);
create index idx_poin_log_anggota_ref on public.anggota_poin_log (anggota_ref);
create index idx_reward_penukaran_anggota_ref on public.reward_penukaran (anggota_ref);
create index idx_trust_score_anggota_ref on public.anggota_trust_score (anggota_ref);
create index idx_notifikasi_anggota_ref on public.notifikasi (anggota_ref);
create index idx_notifikasi_is_read on public.notifikasi (is_read);


-- =====================================================================
-- BAGIAN 4 — ROW LEVEL SECURITY (STARTER POLICIES)
-- =====================================================================
-- Catatan: policy di bawah ini adalah baseline yang aman untuk MVP:
--  - Anggota hanya boleh melihat/mengubah data miliknya sendiri
--    (dicocokkan lewat anggota_koperasi.user_id = auth.uid()).
--  - Pengurus (punya row di pengurus_koperasi dengan user_id = auth.uid())
--    boleh akses penuh data koperasinya sendiri.
--  - Data referensi (wilayah, dokumen ref, badge, mission, reward
--    katalog) readable oleh semua user yang sudah login.
-- Silakan disesuaikan lagi sesuai kebutuhan produksi.

alter table public.referensi_wilayah enable row level security;
alter table public.referensi_koperasi_wilayah enable row level security;
alter table public.profil_koperasi enable row level security;
alter table public.anggota_koperasi enable row level security;
alter table public.simpanan_anggota enable row level security;
alter table public.rat_koperasi enable row level security;
alter table public.pengurus_koperasi enable row level security;
alter table public.referensi_dokumen_koperasi enable row level security;
alter table public.dokumen_koperasi enable row level security;
alter table public.voting_polling enable row level security;
alter table public.voting_opsi enable row level security;
alter table public.voting_jawaban enable row level security;
alter table public.forum_post enable row level security;
alter table public.forum_komentar enable row level security;
alter table public.event_koperasi enable row level security;
alter table public.event_peserta enable row level security;
alter table public.gamifikasi_badge enable row level security;
alter table public.gamifikasi_mission enable row level security;
alter table public.anggota_mission_progress enable row level security;
alter table public.anggota_badge enable row level security;
alter table public.anggota_poin_log enable row level security;
alter table public.reward_katalog enable row level security;
alter table public.reward_penukaran enable row level security;
alter table public.anggota_trust_score enable row level security;
alter table public.notifikasi enable row level security;

-- --- Referensi umum: boleh dibaca semua user login ---
create policy "read referensi_wilayah" on public.referensi_wilayah for select to authenticated using (true);
create policy "read referensi_koperasi_wilayah" on public.referensi_koperasi_wilayah for select to authenticated using (true);
create policy "read profil_koperasi" on public.profil_koperasi for select to authenticated using (true);
create policy "read referensi_dokumen_koperasi" on public.referensi_dokumen_koperasi for select to authenticated using (true);
create policy "read gamifikasi_badge" on public.gamifikasi_badge for select to authenticated using (true);
create policy "read gamifikasi_mission" on public.gamifikasi_mission for select to authenticated using (true);
create policy "read reward_katalog" on public.reward_katalog for select to authenticated using (true);

-- --- anggota_koperasi: anggota lihat/ubah data sendiri; pengurus lihat semua anggota koperasinya ---
create policy "anggota read own" on public.anggota_koperasi for select to authenticated
  using (user_id = auth.uid());
create policy "anggota update own" on public.anggota_koperasi for update to authenticated
  using (user_id = auth.uid());
create policy "pengurus read anggota koperasinya" on public.anggota_koperasi for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));

-- --- simpanan_anggota: anggota lihat simpanan sendiri; pengurus lihat semua simpanan koperasinya ---
create policy "anggota read simpanan sendiri" on public.simpanan_anggota for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "pengurus read simpanan koperasinya" on public.simpanan_anggota for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));

-- --- rat_koperasi & dokumen_koperasi: readable oleh anggota & pengurus koperasi terkait ---
create policy "anggota read rat koperasinya" on public.rat_koperasi for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.anggota_koperasi where user_id = auth.uid())
      or koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));
create policy "anggota read dokumen koperasinya" on public.dokumen_koperasi for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.anggota_koperasi where user_id = auth.uid())
      or koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));

-- --- pengurus_koperasi: hanya sesama pengurus koperasi yang sama bisa lihat ---
create policy "pengurus read sesama pengurus" on public.pengurus_koperasi for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));

-- --- Voting: anggota koperasi terkait boleh lihat & vote; pengurus boleh kelola ---
create policy "anggota read voting koperasinya" on public.voting_polling for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.anggota_koperasi where user_id = auth.uid())
      or koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));
create policy "pengurus kelola voting" on public.voting_polling for all to authenticated
  using (koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));

create policy "read voting_opsi" on public.voting_opsi for select to authenticated using (true);
create policy "anggota vote sekali" on public.voting_jawaban for insert to authenticated
  with check (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota lihat jawaban sendiri" on public.voting_jawaban for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));

-- --- Forum: anggota koperasi terkait boleh baca & posting ---
create policy "anggota read forum koperasinya" on public.forum_post for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.anggota_koperasi where user_id = auth.uid())
      or koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));
create policy "anggota posting forum" on public.forum_post for insert to authenticated
  with check (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "read forum_komentar" on public.forum_komentar for select to authenticated using (true);
create policy "anggota komentar" on public.forum_komentar for insert to authenticated
  with check (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));

-- --- Events ---
create policy "anggota read event koperasinya" on public.event_koperasi for select to authenticated
  using (koperasi_ref in (select koperasi_ref from public.anggota_koperasi where user_id = auth.uid())
      or koperasi_ref in (select koperasi_ref from public.pengurus_koperasi where user_id = auth.uid()));
create policy "anggota daftar event" on public.event_peserta for insert to authenticated
  with check (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota lihat pendaftaran sendiri" on public.event_peserta for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));

-- --- Gamification & Reward: anggota lihat/klaim progress & poin sendiri ---
create policy "anggota read progress sendiri" on public.anggota_mission_progress for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota read badge sendiri" on public.anggota_badge for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota read poin sendiri" on public.anggota_poin_log for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota tukar reward" on public.reward_penukaran for insert to authenticated
  with check (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "anggota read penukaran sendiri" on public.reward_penukaran for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));

-- --- Trust score & notifikasi: hanya milik sendiri ---
create policy "anggota read trust score sendiri" on public.anggota_trust_score for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));
create policy "user read notifikasi sendiri" on public.notifikasi for select to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid())
      or pengurus_ref in (select pengurus_ref from public.pengurus_koperasi where user_id = auth.uid()));
create policy "user update notifikasi sendiri" on public.notifikasi for update to authenticated
  using (anggota_ref in (select anggota_ref from public.anggota_koperasi where user_id = auth.uid()));

-- =====================================================================
-- SELESAI
-- =====================================================================
-- Ringkasan: 9 tabel dari metadata (lean subset) + 16 tabel native Kopita
-- untuk voting, forum, event, gamification, reward, trust score, dan
-- notification — total 25 tabel, siap dijalankan di SQL Editor Supabase.
-- =====================================================================

