export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      referensi_wilayah: {
        Row: {
          kode_wilayah: string;
          provinsi: string | null;
          kab_kota: string | null;
          kecamatan: string | null;
          desa_kelurahan: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          kode_wilayah: string;
          provinsi?: string | null;
          kab_kota?: string | null;
          kecamatan?: string | null;
          desa_kelurahan?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          kode_wilayah?: string;
          provinsi?: string | null;
          kab_kota?: string | null;
          kecamatan?: string | null;
          desa_kelurahan?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [];
      };

      referensi_koperasi_wilayah: {
        Row: {
          koperasi_ref: string;
          kode_wilayah: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          koperasi_ref: string;
          kode_wilayah?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          koperasi_ref?: string;
          kode_wilayah?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "referensi_koperasi_wilayah_kode_wilayah_fkey";
            columns: ["kode_wilayah"];
            isOneToOne: false;
            referencedRelation: "referensi_wilayah";
            referencedColumns: ["kode_wilayah"];
          },
        ];
      };

      profil_koperasi: {
        Row: {
          koperasi_ref: string;
          nama_koperasi: string | null;
          status_registrasi: string | null;
          bentuk_koperasi: string | null;
          kategori_usaha: string | null;
          nik_koperasi: string | null;
          alamat_lengkap: string | null;
          kode_pos: string | null;
          koordinat_dibulatkan: string | null;
          modal_awal: string | null;
          sumber_persetujuan: string | null;
          tentang_koperasi: string | null;
          pola_pengelolaan: string | null;
          metode_pengisian: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          koperasi_ref: string;
          nama_koperasi?: string | null;
          status_registrasi?: string | null;
          bentuk_koperasi?: string | null;
          kategori_usaha?: string | null;
          nik_koperasi?: string | null;
          alamat_lengkap?: string | null;
          kode_pos?: string | null;
          koordinat_dibulatkan?: string | null;
          modal_awal?: string | null;
          sumber_persetujuan?: string | null;
          tentang_koperasi?: string | null;
          pola_pengelolaan?: string | null;
          metode_pengisian?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          koperasi_ref?: string;
          nama_koperasi?: string | null;
          status_registrasi?: string | null;
          bentuk_koperasi?: string | null;
          kategori_usaha?: string | null;
          nik_koperasi?: string | null;
          alamat_lengkap?: string | null;
          kode_pos?: string | null;
          koordinat_dibulatkan?: string | null;
          modal_awal?: string | null;
          sumber_persetujuan?: string | null;
          tentang_koperasi?: string | null;
          pola_pengelolaan?: string | null;
          metode_pengisian?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profil_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: true;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
        ];
      };

      anggota_koperasi: {
        Row: {
          anggota_ref: string;
          koperasi_ref: string;
          kode_wilayah: string | null;
          user_id: string | null;
          nama: string | null;
          nik: string | null;
          jenis_kelamin: string | null;
          status_keanggotaan: string | null;
          tanggal_terdaftar: string | null;
          file_ktp: string | null;
          status_akun: string | null;
          pekerjaan: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          anggota_ref: string;
          koperasi_ref: string;
          kode_wilayah?: string | null;
          user_id?: string | null;
          nama?: string | null;
          nik?: string | null;
          jenis_kelamin?: string | null;
          status_keanggotaan?: string | null;
          tanggal_terdaftar?: string | null;
          file_ktp?: string | null;
          status_akun?: string | null;
          pekerjaan?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          anggota_ref?: string;
          koperasi_ref?: string;
          kode_wilayah?: string | null;
          user_id?: string | null;
          nama?: string | null;
          nik?: string | null;
          jenis_kelamin?: string | null;
          status_keanggotaan?: string | null;
          tanggal_terdaftar?: string | null;
          file_ktp?: string | null;
          status_akun?: string | null;
          pekerjaan?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "anggota_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "anggota_koperasi_kode_wilayah_fkey";
            columns: ["kode_wilayah"];
            isOneToOne: false;
            referencedRelation: "referensi_wilayah";
            referencedColumns: ["kode_wilayah"];
          },
        ];
      };

      simpanan_anggota: {
        Row: {
          simpanan_ref: string;
          koperasi_ref: string;
          anggota_ref: string;
          periode_pembayaran: string | null;
          jumlah_simpanan: number | null;
          status: string | null;
          dibuat_pada: string | null;
          dibayar_pada: string | null;
        };
        Insert: {
          simpanan_ref: string;
          koperasi_ref: string;
          anggota_ref: string;
          periode_pembayaran?: string | null;
          jumlah_simpanan?: number | null;
          status?: string | null;
          dibuat_pada?: string | null;
          dibayar_pada?: string | null;
        };
        Update: {
          simpanan_ref?: string;
          koperasi_ref?: string;
          anggota_ref?: string;
          periode_pembayaran?: string | null;
          jumlah_simpanan?: number | null;
          status?: string | null;
          dibuat_pada?: string | null;
          dibayar_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "simpanan_anggota_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "simpanan_anggota_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      rat_koperasi: {
        Row: {
          rat_sample_id: string;
          koperasi_ref: string;
          jenis_sektor_koperasi: string | null;
          urutan_rat: string | null;
          tahun_buku: number | null;
          tahun_rencana_kerja: number | null;
          tahun_rencana_anggaran: number | null;
          tanggal_rat: string | null;
          jumlah_peserta_rat: number | null;
          status_rat: string | null;
          tahap_rat: string | null;
          laporan_posisi_keuangan: Json | null;
          laporan_hasil_usaha: Json | null;
          rapb_posisi_keuangan: Json | null;
          rapb_hasil_usaha: Json | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          rat_sample_id: string;
          koperasi_ref: string;
          jenis_sektor_koperasi?: string | null;
          urutan_rat?: string | null;
          tahun_buku?: number | null;
          tahun_rencana_kerja?: number | null;
          tahun_rencana_anggaran?: number | null;
          tanggal_rat?: string | null;
          jumlah_peserta_rat?: number | null;
          status_rat?: string | null;
          tahap_rat?: string | null;
          laporan_posisi_keuangan?: Json | null;
          laporan_hasil_usaha?: Json | null;
          rapb_posisi_keuangan?: Json | null;
          rapb_hasil_usaha?: Json | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          rat_sample_id?: string;
          koperasi_ref?: string;
          jenis_sektor_koperasi?: string | null;
          urutan_rat?: string | null;
          tahun_buku?: number | null;
          tahun_rencana_kerja?: number | null;
          tahun_rencana_anggaran?: number | null;
          tanggal_rat?: string | null;
          jumlah_peserta_rat?: number | null;
          status_rat?: string | null;
          tahap_rat?: string | null;
          laporan_posisi_keuangan?: Json | null;
          laporan_hasil_usaha?: Json | null;
          rapb_posisi_keuangan?: Json | null;
          rapb_hasil_usaha?: Json | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "rat_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
        ];
      };

      pengurus_koperasi: {
        Row: {
          pengurus_ref: string;
          koperasi_ref: string;
          user_id: string | null;
          nama: string | null;
          jabatan: string | null;
          status: string | null;
          no_hp: string | null;
          nik: string | null;
          jenis_kelamin: string | null;
          foto_profil: string | null;
          email: string | null;
          alamat: string | null;
          kode_pos: string | null;
          tanggal_lahir: string | null;
          status_pendidikan: string | null;
          periode_mulai: string | null;
          periode_selesai: string | null;
          file_ktp: string | null;
          sumber_data: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          pengurus_ref: string;
          koperasi_ref: string;
          user_id?: string | null;
          nama?: string | null;
          jabatan?: string | null;
          status?: string | null;
          no_hp?: string | null;
          nik?: string | null;
          jenis_kelamin?: string | null;
          foto_profil?: string | null;
          email?: string | null;
          alamat?: string | null;
          kode_pos?: string | null;
          tanggal_lahir?: string | null;
          status_pendidikan?: string | null;
          periode_mulai?: string | null;
          periode_selesai?: string | null;
          file_ktp?: string | null;
          sumber_data?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          pengurus_ref?: string;
          koperasi_ref?: string;
          user_id?: string | null;
          nama?: string | null;
          jabatan?: string | null;
          status?: string | null;
          no_hp?: string | null;
          nik?: string | null;
          jenis_kelamin?: string | null;
          foto_profil?: string | null;
          email?: string | null;
          alamat?: string | null;
          kode_pos?: string | null;
          tanggal_lahir?: string | null;
          status_pendidikan?: string | null;
          periode_mulai?: string | null;
          periode_selesai?: string | null;
          file_ktp?: string | null;
          sumber_data?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "pengurus_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
        ];
      };

      referensi_dokumen_koperasi: {
        Row: {
          jenis_dokumen_ref: string;
          nama_dokumen: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          jenis_dokumen_ref: string;
          nama_dokumen?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          jenis_dokumen_ref?: string;
          nama_dokumen?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [];
      };

      dokumen_koperasi: {
        Row: {
          dokumen_ref: string;
          koperasi_ref: string;
          jenis_dokumen_ref: string;
          nomor: string | null;
          tanggal_berlaku: string | null;
          tanggal_kadaluarsa: string | null;
          alamat_pada_dokumen: string | null;
          unggahan_dokumen: string | null;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          dokumen_ref: string;
          koperasi_ref: string;
          jenis_dokumen_ref: string;
          nomor?: string | null;
          tanggal_berlaku?: string | null;
          tanggal_kadaluarsa?: string | null;
          alamat_pada_dokumen?: string | null;
          unggahan_dokumen?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          dokumen_ref?: string;
          koperasi_ref?: string;
          jenis_dokumen_ref?: string;
          nomor?: string | null;
          tanggal_berlaku?: string | null;
          tanggal_kadaluarsa?: string | null;
          alamat_pada_dokumen?: string | null;
          unggahan_dokumen?: string | null;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "dokumen_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "dokumen_koperasi_jenis_dokumen_ref_fkey";
            columns: ["jenis_dokumen_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_dokumen_koperasi";
            referencedColumns: ["jenis_dokumen_ref"];
          },
        ];
      };

      voting_polling: {
        Row: {
          voting_id: string;
          koperasi_ref: string;
          rat_sample_id: string | null;
          dibuat_oleh: string | null;
          judul: string;
          deskripsi: string | null;
          tipe: string;
          tanggal_mulai: string;
          tanggal_selesai: string;
          status: string;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          voting_id?: string;
          koperasi_ref: string;
          rat_sample_id?: string | null;
          dibuat_oleh?: string | null;
          judul: string;
          deskripsi?: string | null;
          tipe?: string;
          tanggal_mulai: string;
          tanggal_selesai: string;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          voting_id?: string;
          koperasi_ref?: string;
          rat_sample_id?: string | null;
          dibuat_oleh?: string | null;
          judul?: string;
          deskripsi?: string | null;
          tipe?: string;
          tanggal_mulai?: string;
          tanggal_selesai?: string;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "voting_polling_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "voting_polling_rat_sample_id_fkey";
            columns: ["rat_sample_id"];
            isOneToOne: false;
            referencedRelation: "rat_koperasi";
            referencedColumns: ["rat_sample_id"];
          },
          {
            foreignKeyName: "voting_polling_dibuat_oleh_fkey";
            columns: ["dibuat_oleh"];
            isOneToOne: false;
            referencedRelation: "pengurus_koperasi";
            referencedColumns: ["pengurus_ref"];
          },
        ];
      };

      voting_opsi: {
        Row: {
          opsi_id: string;
          voting_id: string;
          opsi_text: string;
          urutan: number | null;
        };
        Insert: {
          opsi_id?: string;
          voting_id: string;
          opsi_text: string;
          urutan?: number | null;
        };
        Update: {
          opsi_id?: string;
          voting_id?: string;
          opsi_text?: string;
          urutan?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "voting_opsi_voting_id_fkey";
            columns: ["voting_id"];
            isOneToOne: false;
            referencedRelation: "voting_polling";
            referencedColumns: ["voting_id"];
          },
        ];
      };

      voting_jawaban: {
        Row: {
          jawaban_id: string;
          voting_id: string;
          opsi_id: string;
          anggota_ref: string;
          dibuat_pada: string | null;
        };
        Insert: {
          jawaban_id?: string;
          voting_id: string;
          opsi_id: string;
          anggota_ref: string;
          dibuat_pada?: string | null;
        };
        Update: {
          jawaban_id?: string;
          voting_id?: string;
          opsi_id?: string;
          anggota_ref?: string;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "voting_jawaban_voting_id_fkey";
            columns: ["voting_id"];
            isOneToOne: false;
            referencedRelation: "voting_polling";
            referencedColumns: ["voting_id"];
          },
          {
            foreignKeyName: "voting_jawaban_opsi_id_fkey";
            columns: ["opsi_id"];
            isOneToOne: false;
            referencedRelation: "voting_opsi";
            referencedColumns: ["opsi_id"];
          },
          {
            foreignKeyName: "voting_jawaban_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      forum_post: {
        Row: {
          post_id: string;
          koperasi_ref: string;
          anggota_ref: string | null;
          pengurus_ref: string | null;
          judul: string | null;
          konten: string;
          tipe: string;
          status: string;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          post_id?: string;
          koperasi_ref: string;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          judul?: string | null;
          konten: string;
          tipe?: string;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          post_id?: string;
          koperasi_ref?: string;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          judul?: string | null;
          konten?: string;
          tipe?: string;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "forum_post_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "forum_post_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
          {
            foreignKeyName: "forum_post_pengurus_ref_fkey";
            columns: ["pengurus_ref"];
            isOneToOne: false;
            referencedRelation: "pengurus_koperasi";
            referencedColumns: ["pengurus_ref"];
          },
        ];
      };

      forum_komentar: {
        Row: {
          komentar_id: string;
          post_id: string;
          anggota_ref: string | null;
          pengurus_ref: string | null;
          konten: string;
          dibuat_pada: string | null;
        };
        Insert: {
          komentar_id?: string;
          post_id: string;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          konten: string;
          dibuat_pada?: string | null;
        };
        Update: {
          komentar_id?: string;
          post_id?: string;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          konten?: string;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "forum_komentar_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "forum_post";
            referencedColumns: ["post_id"];
          },
          {
            foreignKeyName: "forum_komentar_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
          {
            foreignKeyName: "forum_komentar_pengurus_ref_fkey";
            columns: ["pengurus_ref"];
            isOneToOne: false;
            referencedRelation: "pengurus_koperasi";
            referencedColumns: ["pengurus_ref"];
          },
        ];
      };

      event_koperasi: {
        Row: {
          event_id: string;
          koperasi_ref: string;
          dibuat_oleh: string | null;
          judul: string;
          deskripsi: string | null;
          lokasi: string | null;
          tanggal_mulai: string;
          tanggal_selesai: string | null;
          kuota: number | null;
          foto_event: string | null;
          status: string;
          dibuat_pada: string | null;
          diperbarui_pada: string | null;
        };
        Insert: {
          event_id?: string;
          koperasi_ref: string;
          dibuat_oleh?: string | null;
          judul: string;
          deskripsi?: string | null;
          lokasi?: string | null;
          tanggal_mulai: string;
          tanggal_selesai?: string | null;
          kuota?: number | null;
          foto_event?: string | null;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Update: {
          event_id?: string;
          koperasi_ref?: string;
          dibuat_oleh?: string | null;
          judul?: string;
          deskripsi?: string | null;
          lokasi?: string | null;
          tanggal_mulai?: string;
          tanggal_selesai?: string | null;
          kuota?: number | null;
          foto_event?: string | null;
          status?: string;
          dibuat_pada?: string | null;
          diperbarui_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_koperasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "event_koperasi_dibuat_oleh_fkey";
            columns: ["dibuat_oleh"];
            isOneToOne: false;
            referencedRelation: "pengurus_koperasi";
            referencedColumns: ["pengurus_ref"];
          },
        ];
      };

      event_peserta: {
        Row: {
          peserta_id: string;
          event_id: string;
          anggota_ref: string;
          status_pendaftaran: string;
          checked_in_pada: string | null;
          dibuat_pada: string | null;
        };
        Insert: {
          peserta_id?: string;
          event_id: string;
          anggota_ref: string;
          status_pendaftaran?: string;
          checked_in_pada?: string | null;
          dibuat_pada?: string | null;
        };
        Update: {
          peserta_id?: string;
          event_id?: string;
          anggota_ref?: string;
          status_pendaftaran?: string;
          checked_in_pada?: string | null;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "event_peserta_event_id_fkey";
            columns: ["event_id"];
            isOneToOne: false;
            referencedRelation: "event_koperasi";
            referencedColumns: ["event_id"];
          },
          {
            foreignKeyName: "event_peserta_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      gamifikasi_badge: {
        Row: {
          badge_id: string;
          nama_badge: string;
          deskripsi: string | null;
          icon_url: string | null;
          urutan_level: number | null;
          dibuat_pada: string | null;
        };
        Insert: {
          badge_id?: string;
          nama_badge: string;
          deskripsi?: string | null;
          icon_url?: string | null;
          urutan_level?: number | null;
          dibuat_pada?: string | null;
        };
        Update: {
          badge_id?: string;
          nama_badge?: string;
          deskripsi?: string | null;
          icon_url?: string | null;
          urutan_level?: number | null;
          dibuat_pada?: string | null;
        };
        Relationships: [];
      };

      gamifikasi_mission: {
        Row: {
          mission_id: string;
          nama_mission: string;
          deskripsi: string | null;
          tipe: string;
          target_value: number;
          poin_reward: number;
          badge_id: string | null;
          status: string;
          dibuat_pada: string | null;
        };
        Insert: {
          mission_id?: string;
          nama_mission: string;
          deskripsi?: string | null;
          tipe: string;
          target_value?: number;
          poin_reward?: number;
          badge_id?: string | null;
          status?: string;
          dibuat_pada?: string | null;
        };
        Update: {
          mission_id?: string;
          nama_mission?: string;
          deskripsi?: string | null;
          tipe?: string;
          target_value?: number;
          poin_reward?: number;
          badge_id?: string | null;
          status?: string;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "gamifikasi_mission_badge_id_fkey";
            columns: ["badge_id"];
            isOneToOne: false;
            referencedRelation: "gamifikasi_badge";
            referencedColumns: ["badge_id"];
          },
        ];
      };

      anggota_mission_progress: {
        Row: {
          progress_id: string;
          anggota_ref: string;
          mission_id: string;
          progress_value: number;
          status: string;
          completed_pada: string | null;
          dibuat_pada: string | null;
        };
        Insert: {
          progress_id?: string;
          anggota_ref: string;
          mission_id: string;
          progress_value?: number;
          status?: string;
          completed_pada?: string | null;
          dibuat_pada?: string | null;
        };
        Update: {
          progress_id?: string;
          anggota_ref?: string;
          mission_id?: string;
          progress_value?: number;
          status?: string;
          completed_pada?: string | null;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "anggota_mission_progress_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
          {
            foreignKeyName: "anggota_mission_progress_mission_id_fkey";
            columns: ["mission_id"];
            isOneToOne: false;
            referencedRelation: "gamifikasi_mission";
            referencedColumns: ["mission_id"];
          },
        ];
      };

      anggota_badge: {
        Row: {
          anggota_badge_id: string;
          anggota_ref: string;
          badge_id: string;
          diperoleh_pada: string | null;
        };
        Insert: {
          anggota_badge_id?: string;
          anggota_ref: string;
          badge_id: string;
          diperoleh_pada?: string | null;
        };
        Update: {
          anggota_badge_id?: string;
          anggota_ref?: string;
          badge_id?: string;
          diperoleh_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "anggota_badge_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
          {
            foreignKeyName: "anggota_badge_badge_id_fkey";
            columns: ["badge_id"];
            isOneToOne: false;
            referencedRelation: "gamifikasi_badge";
            referencedColumns: ["badge_id"];
          },
        ];
      };

      anggota_poin_log: {
        Row: {
          poin_log_id: string;
          anggota_ref: string;
          jumlah_poin: number;
          sumber: string;
          referensi_id: string | null;
          keterangan: string | null;
          dibuat_pada: string | null;
        };
        Insert: {
          poin_log_id?: string;
          anggota_ref: string;
          jumlah_poin: number;
          sumber: string;
          referensi_id?: string | null;
          keterangan?: string | null;
          dibuat_pada?: string | null;
        };
        Update: {
          poin_log_id?: string;
          anggota_ref?: string;
          jumlah_poin?: number;
          sumber?: string;
          referensi_id?: string | null;
          keterangan?: string | null;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "anggota_poin_log_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      reward_katalog: {
        Row: {
          reward_id: string;
          koperasi_ref: string | null;
          nama_reward: string;
          deskripsi: string | null;
          tipe: string;
          poin_dibutuhkan: number;
          stok: number | null;
          foto_reward: string | null;
          status: string;
          dibuat_pada: string | null;
        };
        Insert: {
          reward_id?: string;
          koperasi_ref?: string | null;
          nama_reward: string;
          deskripsi?: string | null;
          tipe?: string;
          poin_dibutuhkan: number;
          stok?: number | null;
          foto_reward?: string | null;
          status?: string;
          dibuat_pada?: string | null;
        };
        Update: {
          reward_id?: string;
          koperasi_ref?: string | null;
          nama_reward?: string;
          deskripsi?: string | null;
          tipe?: string;
          poin_dibutuhkan?: number;
          stok?: number | null;
          foto_reward?: string | null;
          status?: string;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reward_katalog_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
        ];
      };

      reward_penukaran: {
        Row: {
          penukaran_id: string;
          reward_id: string;
          anggota_ref: string;
          poin_digunakan: number;
          status: string;
          dibuat_pada: string | null;
          diproses_pada: string | null;
        };
        Insert: {
          penukaran_id?: string;
          reward_id: string;
          anggota_ref: string;
          poin_digunakan: number;
          status?: string;
          dibuat_pada?: string | null;
          diproses_pada?: string | null;
        };
        Update: {
          penukaran_id?: string;
          reward_id?: string;
          anggota_ref?: string;
          poin_digunakan?: number;
          status?: string;
          dibuat_pada?: string | null;
          diproses_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reward_penukaran_reward_id_fkey";
            columns: ["reward_id"];
            isOneToOne: false;
            referencedRelation: "reward_katalog";
            referencedColumns: ["reward_id"];
          },
          {
            foreignKeyName: "reward_penukaran_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      anggota_trust_score: {
        Row: {
          trust_score_id: string;
          anggota_ref: string;
          skor: number;
          periode: string;
          keterangan: string | null;
          dibuat_pada: string | null;
        };
        Insert: {
          trust_score_id?: string;
          anggota_ref: string;
          skor: number;
          periode?: string;
          keterangan?: string | null;
          dibuat_pada?: string | null;
        };
        Update: {
          trust_score_id?: string;
          anggota_ref?: string;
          skor?: number;
          periode?: string;
          keterangan?: string | null;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "anggota_trust_score_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
        ];
      };

      notifikasi: {
        Row: {
          notifikasi_id: string;
          koperasi_ref: string | null;
          anggota_ref: string | null;
          pengurus_ref: string | null;
          target_role: string;
          judul: string;
          pesan: string;
          tipe: string;
          referensi_id: string | null;
          is_read: boolean;
          dibuat_pada: string | null;
        };
        Insert: {
          notifikasi_id?: string;
          koperasi_ref?: string | null;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          target_role?: string;
          judul: string;
          pesan: string;
          tipe: string;
          referensi_id?: string | null;
          is_read?: boolean;
          dibuat_pada?: string | null;
        };
        Update: {
          notifikasi_id?: string;
          koperasi_ref?: string | null;
          anggota_ref?: string | null;
          pengurus_ref?: string | null;
          target_role?: string;
          judul?: string;
          pesan?: string;
          tipe?: string;
          referensi_id?: string | null;
          is_read?: boolean;
          dibuat_pada?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "notifikasi_koperasi_ref_fkey";
            columns: ["koperasi_ref"];
            isOneToOne: false;
            referencedRelation: "referensi_koperasi_wilayah";
            referencedColumns: ["koperasi_ref"];
          },
          {
            foreignKeyName: "notifikasi_anggota_ref_fkey";
            columns: ["anggota_ref"];
            isOneToOne: false;
            referencedRelation: "anggota_koperasi";
            referencedColumns: ["anggota_ref"];
          },
          {
            foreignKeyName: "notifikasi_pengurus_ref_fkey";
            columns: ["pengurus_ref"];
            isOneToOne: false;
            referencedRelation: "pengurus_koperasi";
            referencedColumns: ["pengurus_ref"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      check_nik_terdaftar: {
        Args: { p_nik: string };
        Returns: boolean;
      };
      get_email_by_identifier: {
        Args: { p_identifier: string };
        Returns: string;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DefaultSchema = Database["public"];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database;
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;