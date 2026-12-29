import { DEMO_ACCOUNTS } from "./config";

export type Row = Record<string, unknown>;
export type DemoUser = { id: string; email: string; full_name: string };
export type DemoState = {
  users: DemoUser[];
  currentUserId: string | null;
  tables: Record<string, Row[]>;
};

const KOP = "KOP-DEMO-01";
const DAY = 86_400_000;

/** Every person, number and address below is invented. Dates are relative, so the demo never looks stale. */
export function createSeed(now = new Date()): DemoState {
  const at = (days: number, hour = 9) => {
    const d = new Date(now.getTime() + days * DAY);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const date = (days: number) => at(days).slice(0, 10);
  const year = now.getFullYear();
  const period = (monthsAgo: number) =>
    new Date(year, now.getMonth() - monthsAgo, 1).toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });

  const people: [
    nama: string,
    jk: "L" | "P",
    kerja: string,
    status: string,
    hari: number,
    skor: number,
  ][] = [
    ["Sekar Contoh", "P", "Pedagang", "Approved", -640, 92],
    ["Bima Contoh", "L", "Petani", "Approved", -610, 68],
    ["Ratna Contoh", "P", "Guru", "Approved", -540, 74],
    ["Tirta Contoh", "L", "Peternak", "Approved", -420, 88],
    ["Laras Contoh", "P", "Penjahit", "Approved", -150, 81],
    ["Galih Contoh", "L", "Nelayan", "Approved", -118, 57],
    ["Wulan Contoh", "P", "Pedagang", "Approved", -84, 63],
    ["Damar Contoh", "L", "Pengrajin", "Approved", -52, 45],
    ["Intan Contoh", "P", "Wiraswasta", "Requested", -4, 38],
    ["Raka Contoh", "L", "Petani", "Requested", -1, 35],
  ];
  const ref = (i: number) => `ANG-${String(i + 1).padStart(2, "0")}`;
  const nik = (n: number) => String(n).padStart(16, "0");

  const anggota = people.map(([nama, jk, pekerjaan, status, hari], i) => ({
    anggota_ref: ref(i),
    koperasi_ref: KOP,
    kode_wilayah: "DEMO",
    user_id: i === 0 ? "demo-anggota" : null,
    nama,
    nik: nik(i + 1),
    jenis_kelamin: jk,
    status_keanggotaan: status,
    tanggal_terdaftar: date(hari),
    status_akun: "Punya Akun",
    pekerjaan,
    dibuat_pada: at(hari),
  }));

  const simpanan: Row[] = [];
  people.forEach(([, , , status, hari], i) => {
    if (status !== "Approved") return;
    simpanan.push({
      simpanan_ref: `SIM-${i}-P`,
      koperasi_ref: KOP,
      anggota_ref: ref(i),
      periode_pembayaran: "Simpanan Pokok",
      jumlah_simpanan: 500_000,
      status: "PAID",
      dibuat_pada: at(hari),
      dibayar_pada: at(hari),
    });
    for (let m = 5; m >= 0; m--) {
      const created = new Date(year, now.getMonth() - m, 1, 9);
      if (created.getTime() < now.getTime() + hari * DAY) continue;
      const paid = m > 0 || i % 3 === 0;
      simpanan.push({
        simpanan_ref: `SIM-${i}-${m}`,
        koperasi_ref: KOP,
        anggota_ref: ref(i),
        periode_pembayaran: `Simpanan Wajib ${period(m)}`,
        jumlah_simpanan: i === 0 ? 250_000 : 100_000,
        status: paid ? "PAID" : "PENDING",
        dibuat_pada: created.toISOString(),
        dibayar_pada: paid ? created.toISOString() : null,
      });
    }
  });

  const rat = [3, 2, 1].map((ago, i) => ({
    rat_sample_id: `RAT-${ago}`,
    koperasi_ref: KOP,
    urutan_rat: `RAT ke-${i + 1}`,
    tahun_buku: year - ago,
    tanggal_rat: `${year - ago + 1}-02-20`,
    jumlah_peserta_rat: [19, 26, 41][i],
    status_rat: "SELESAI",
    tahap_rat: "Selesai",
    laporan_posisi_keuangan: {
      total_aset: [95, 140, 185][i] * 1_000_000,
      total_kewajiban: [20, 32, 45][i] * 1_000_000,
      total_ekuitas: [75, 108, 140][i] * 1_000_000,
    },
    laporan_hasil_usaha: {
      pendapatan: [32, 47, 62][i] * 1_000_000,
      beban: [21, 30, 38][i] * 1_000_000,
      shu: [11, 17, 24][i] * 1_000_000,
    },
  }));

  const voting = [
    [
      "V1",
      "Persetujuan Laporan Hasil Usaha",
      "Persetujuan laporan hasil usaha dan pembagian SHU.",
      "ACTIVE",
      -3,
      ["Setuju", "Tidak Setuju", "Abstain"],
    ],
    [
      "V2",
      "Prioritas Pengembangan Gerai",
      "Aspirasi anggota soal prioritas gerai tahun ini.",
      "ACTIVE",
      -6,
      ["Renovasi Gerai Lama", "Buka Gerai Baru", "Fokus Pelatihan Dulu"],
    ],
    [
      "V3",
      "Jadwal Pelatihan Panen",
      "Pemilihan jadwal pelatihan pengolahan hasil panen.",
      "CLOSED",
      -60,
      ["Sabtu Pagi", "Minggu Pagi"],
    ],
  ] as const;
  const votes: [string, number, number[]][] = [
    ["V1", 0, [1, 2, 4]],
    ["V1", 1, [5]],
    ["V2", 0, [1]],
    ["V2", 1, [2, 3, 6]],
    ["V2", 2, [4]],
    ["V3", 0, [0, 1, 3, 4]],
    ["V3", 1, [2, 5]],
  ];

  const events = [
    [
      "E1",
      "Rapat Anggota Tahunan",
      "Laporan tahun buku terakhir dan rencana kerja.",
      "Balai Desa Contoh",
      12,
      100,
      "UPCOMING",
    ],
    [
      "E2",
      "Pelatihan Pemasaran Digital UMKM",
      "Belajar memasarkan produk lewat internet.",
      "Kantor Koperasi",
      20,
      40,
      "UPCOMING",
    ],
    [
      "E3",
      "Gotong Royong Gudang",
      "Perbaikan gudang penyimpanan hasil panen.",
      "Gudang Koperasi",
      33,
      30,
      "UPCOMING",
    ],
    [
      "E4",
      "Pelatihan Pengolahan Panen",
      "Meningkatkan nilai jual hasil panen.",
      "Balai Desa Contoh",
      -25,
      35,
      "COMPLETED",
    ],
  ] as const;
  const joined: [string, number[]][] = [
    ["E1", [0, 1, 2, 3, 4]],
    ["E2", [2, 6]],
    ["E3", [1]],
    ["E4", [0, 3, 4, 5]],
  ];

  const badges = [
    ["New Member", "Saat pertama bergabung."],
    ["Bronze", "Rutin masuk dan bertransaksi."],
    ["Silver", "Aktif voting dan ikut kegiatan."],
    ["Gold", "Partisipasi tinggi dan konsisten."],
    ["Village Champion", "Anggota paling aktif di koperasinya."],
  ];
  const missions: [string, string, number, number, number][] = [
    ["Login 7 Hari", "Buka Kopita tujuh hari berturut-turut.", 7, 100, 7],
    ["Ikut Voting", "Ikut dalam voting atau polling koperasi.", 1, 50, 1],
    ["Hadir di Kegiatan", "Hadir di minimal satu kegiatan.", 1, 75, 1],
    ["Aktif di Forum", "Buat tiga postingan atau komentar.", 3, 40, 2],
  ];

  const trust: Row[] = [];
  people.forEach(([, , , , , skor], i) => {
    const steps = i === 0 ? 6 : 1;
    for (let s = steps - 1; s >= 0; s--) {
      trust.push({
        trust_score_id: `TS-${i}-${s}`,
        anggota_ref: ref(i),
        skor: skor - s * 5,
        periode: date(-s * 30),
        dibuat_pada: at(-s * 30),
      });
    }
  });

  return {
    currentUserId: null,
    users: [
      { id: "demo-anggota", email: DEMO_ACCOUNTS.anggota, full_name: "Sekar Contoh" },
      { id: "demo-pengurus", email: DEMO_ACCOUNTS.pengurus, full_name: "Bayu Contoh" },
    ],
    tables: {
      referensi_wilayah: [
        {
          kode_wilayah: "DEMO",
          provinsi: "Provinsi Contoh",
          kab_kota: "Kabupaten Contoh",
          kecamatan: "Kecamatan Contoh",
          desa_kelurahan: "Desa Contoh",
        },
      ],
      referensi_koperasi_wilayah: [
        { koperasi_ref: KOP, kode_wilayah: "DEMO", dibuat_pada: at(-900) },
      ],
      profil_koperasi: [
        {
          koperasi_ref: KOP,
          nama_koperasi: "Koperasi Desa Contoh",
          status_registrasi: "Approved",
          bentuk_koperasi: "Primer",
          kategori_usaha: "Simpan Pinjam",
          nik_koperasi: "KOP-CONTOH-0001",
          alamat_lengkap: "Jl. Contoh No. 1, Desa Contoh",
          kode_pos: "00000",
          modal_awal: "50000000",
          tentang_koperasi:
            "Koperasi fiktif untuk mencoba Kopita. Simpan pinjam dan gerai sembako desa.",
          dibuat_pada: at(-900),
        },
      ],
      anggota_koperasi: anggota,
      pengurus_koperasi: [
        ["demo-pengurus", "Bayu Contoh", "Ketua", DEMO_ACCOUNTS.pengurus],
        [null, "Citra Contoh", "Bendahara", "bendahara@demo.kopita"],
        [null, "Yoga Contoh", "Pengawas", "pengawas@demo.kopita"],
      ].map(([user_id, nama, jabatan, email], i) => ({
        pengurus_ref: `PGR-DEMO-${i + 1}`,
        koperasi_ref: KOP,
        user_id,
        nama,
        jabatan,
        status: "Active",
        email,
        dibuat_pada: at(-800 + i),
      })),
      simpanan_anggota: simpanan,
      rat_koperasi: rat,
      referensi_dokumen_koperasi: [
        { jenis_dokumen_ref: "AKTA", nama_dokumen: "Akta Pendirian Koperasi" },
        { jenis_dokumen_ref: "NIB", nama_dokumen: "Nomor Induk Berusaha (NIB)" },
      ],
      dokumen_koperasi: [
        {
          dokumen_ref: "DOK-1",
          koperasi_ref: KOP,
          jenis_dokumen_ref: "AKTA",
          nomor: "CONTOH/AKTA/001",
          tanggal_berlaku: date(-900),
          tanggal_kadaluarsa: null,
          unggahan_dokumen: null,
          dibuat_pada: at(-900),
        },
        {
          dokumen_ref: "DOK-2",
          koperasi_ref: KOP,
          jenis_dokumen_ref: "NIB",
          nomor: "CONTOH/NIB/001",
          tanggal_berlaku: date(-880),
          tanggal_kadaluarsa: date(946),
          unggahan_dokumen: null,
          dibuat_pada: at(-880),
        },
      ],
      voting_polling: voting.map(([voting_id, judul, deskripsi, status, mulai]) => ({
        voting_id,
        koperasi_ref: KOP,
        judul,
        deskripsi,
        status,
        tanggal_mulai: at(mulai),
        tanggal_selesai: at(mulai + 21),
      })),
      voting_opsi: voting.flatMap(([voting_id, , , , , opsi]) =>
        opsi.map((opsi_text, urutan) => ({
          opsi_id: `${voting_id}-${urutan}`,
          voting_id,
          opsi_text,
          urutan,
        })),
      ),
      voting_jawaban: votes.flatMap(([voting_id, opsi, who]) =>
        who.map((i) => ({
          jawaban_id: `${voting_id}-${i}`,
          voting_id,
          opsi_id: `${voting_id}-${opsi}`,
          anggota_ref: ref(i),
        })),
      ),
      event_koperasi: events.map(([event_id, judul, deskripsi, lokasi, hari, kuota, status]) => ({
        event_id,
        koperasi_ref: KOP,
        judul,
        deskripsi,
        lokasi,
        kuota,
        status,
        foto_event: null,
        tanggal_mulai: at(hari),
        tanggal_selesai: at(hari, 12),
      })),
      event_peserta: joined.flatMap(([event_id, who]) =>
        who.map((i) => ({
          peserta_id: `${event_id}-${i}`,
          event_id,
          anggota_ref: ref(i),
          status_pendaftaran: event_id === "E4" ? "HADIR" : "TERDAFTAR",
          checked_in_pada: event_id === "E4" ? at(-25) : null,
        })),
      ),
      forum_post: [
        {
          post_id: "P1",
          koperasi_ref: KOP,
          anggota_ref: null,
          pengurus_ref: "PGR-DEMO-1",
          judul: "RAT dua minggu lagi",
          konten:
            "Seluruh anggota diundang hadir di Balai Desa Contoh. Daftar lewat menu Kegiatan, ya.",
          tipe: "pengumuman",
          dibuat_pada: at(-1),
        },
        {
          post_id: "P2",
          koperasi_ref: KOP,
          anggota_ref: ref(1),
          pengurus_ref: null,
          judul: "Jam buka gerai diperpanjang",
          konten:
            "Kalau gerai buka sampai jam delapan malam, warga yang pulang kerja masih sempat belanja.",
          tipe: "aspirasi",
          dibuat_pada: at(-3),
        },
        {
          post_id: "P3",
          koperasi_ref: KOP,
          anggota_ref: ref(3),
          pengurus_ref: null,
          judul: "Harga pakan minggu ini",
          konten:
            "Ada yang sudah cek harga pakan minggu ini? Mau bandingkan sebelum beli di koperasi.",
          tipe: "diskusi",
          dibuat_pada: at(-5),
        },
      ],
      forum_komentar: [
        {
          komentar_id: "K1",
          post_id: "P2",
          anggota_ref: null,
          pengurus_ref: "PGR-DEMO-1",
          konten: "Terima kasih usulannya, kami bahas di rapat pengurus.",
          dibuat_pada: at(-2),
        },
        {
          komentar_id: "K2",
          post_id: "P3",
          anggota_ref: ref(2),
          pengurus_ref: null,
          konten: "Kemarin masih sama seperti bulan lalu.",
          dibuat_pada: at(-4),
        },
      ],
      gamifikasi_badge: badges.map(([nama_badge, deskripsi], i) => ({
        badge_id: `B${i}`,
        nama_badge,
        deskripsi,
        urutan_level: i,
      })),
      gamifikasi_mission: missions.map(
        ([nama_mission, deskripsi, target_value, poin_reward], i) => ({
          mission_id: `M${i}`,
          nama_mission,
          deskripsi,
          target_value,
          poin_reward,
          status: "ACTIVE",
        }),
      ),
      anggota_mission_progress: missions.map(([, , target, , value], i) => ({
        progress_id: `MP${i}`,
        anggota_ref: ref(0),
        mission_id: `M${i}`,
        progress_value: value,
        status: value >= target ? "COMPLETED" : "IN_PROGRESS",
      })),
      anggota_badge: [0, 1, 2].map((i) => ({
        anggota_badge_id: `AB${i}`,
        anggota_ref: ref(0),
        badge_id: `B${i}`,
        diperoleh_pada: at(-600 + i * 270),
      })),
      anggota_poin_log: [
        [100, "Misi Login 7 Hari", -40],
        [75, "Misi Hadir di Kegiatan", -25],
        [50, "Misi Ikut Voting", -20],
        [700, "Bonus anggota aktif tahunan", -15],
        [-80, "Penukaran reward", -8],
      ].map(([jumlah_poin, keterangan, hari], i) => ({
        poin_log_id: `PL${i}`,
        anggota_ref: ref(0),
        jumlah_poin,
        sumber: "MISSION",
        keterangan,
        dibuat_pada: at(hari as number),
      })),
      reward_katalog: [
        ["R1", "Voucher Belanja Rp50.000", "Berlaku di gerai koperasi.", 80, 50],
        ["R2", "Tumbler Kopita", "Tumbler dengan logo Kopita.", 160, 30],
        ["R3", "Bebas Biaya Admin 1 Bulan", "Bebas biaya administrasi simpanan.", 1200, null],
      ].map(([reward_id, nama_reward, deskripsi, poin_dibutuhkan, stok]) => ({
        reward_id,
        koperasi_ref: KOP,
        nama_reward,
        deskripsi,
        poin_dibutuhkan,
        stok,
        foto_reward: null,
        status: "ACTIVE",
      })),
      reward_penukaran: [
        {
          penukaran_id: "RP1",
          reward_id: "R1",
          anggota_ref: ref(0),
          poin_digunakan: 80,
          status: "DELIVERED",
          dibuat_pada: at(-8),
        },
      ],
      anggota_trust_score: trust,
      notifikasi: [
        {
          notifikasi_id: "N1",
          anggota_ref: ref(0),
          judul: "Voting baru dibuka",
          pesan: "Persetujuan laporan hasil usaha sudah bisa dipilih.",
          is_read: false,
          dibuat_pada: at(-3),
        },
        {
          notifikasi_id: "N2",
          anggota_ref: ref(0),
          judul: "RAT dua minggu lagi",
          pesan: "Daftar lewat menu Kegiatan.",
          is_read: false,
          dibuat_pada: at(-1),
        },
        {
          notifikasi_id: "N3",
          anggota_ref: ref(0),
          judul: "Reward sudah diterima",
          pesan: "Voucher belanja Anda sudah dikirim.",
          is_read: true,
          dibuat_pada: at(-7),
        },
      ],
    },
  };
}

/** What the database trigger does for a new account, minus any stored password. */
export function createMember(userId: string, meta: Record<string, unknown>): Row {
  const gender = String(meta.jenis_kelamin ?? "");
  return {
    anggota_ref: `ANG-${userId}`,
    koperasi_ref: KOP,
    kode_wilayah: "DEMO",
    user_id: userId,
    nama: meta.full_name ?? "Anggota Demo",
    nik: meta.nik ?? null,
    jenis_kelamin: gender.startsWith("P") ? "P" : "L",
    status_keanggotaan: "Requested",
    tanggal_terdaftar: new Date().toISOString().slice(0, 10),
    status_akun: "Punya Akun",
    pekerjaan: meta.pekerjaan ?? null,
    dibuat_pada: new Date().toISOString(),
  };
}
