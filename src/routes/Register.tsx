import React, { useState } from 'react';
import { supabase } from "@/integrations/supabase/client";
export default function Register() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form Data
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [ktpFile, setKtpFile] = useState<File | null>(null);

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const handleSubmitFinal = async () => {
    if (!ktpFile) {
      alert("Harap unggah foto KTP terlebih dahulu.");
      return;
    }
    setLoading(true);

    try {
      // 1. Buat Akun di Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (authError) throw authError;
      const userId = authData.user?.id;

      // 2. Upload Foto KTP
      const fileExt = ktpFile.name.split('.').pop();
      const fileName = `${userId}-${Math.random()}.${fileExt}`;
      const filePath = `ktp/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('ktp_dokumen')
        .upload(filePath, ktpFile);
      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('ktp_dokumen')
        .getPublicUrl(filePath);
      const ktpUrl = publicUrlData.publicUrl;

      // 3. Simpan ke database
      const anggotaRef = `KOP-ANGGOTA-${Date.now()}`; 
      const { error: dbError } = await supabase
        .from('anggota_koperasi')
        .insert([
          {
            anggota_ref: anggotaRef,
            koperasi_ref: "KOP-DEFAULT-123",
            user_id: userId,
            nama: nama,
            nik: nik,
            file_ktp: ktpUrl,
            status_keanggotaan: "Requested",
          }
        ]);
      if (dbError) throw dbError;

      alert("Pendaftaran berhasil! Menunggu verifikasi pengurus.");
      
    } catch (error: any) {
      alert("Terjadi kesalahan: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-center text-green-700 mb-6">
        Pendaftaran Anggota Kopita
      </h2>
      
      <div className="flex justify-between mb-8 text-sm text-gray-500">
        <span className={step >= 1 ? "font-bold text-green-600" : ""}>1. Akun</span>
        <span className={step >= 2 ? "font-bold text-green-600" : ""}>2. Identitas</span>
        <span className={step >= 3 ? "font-bold text-green-600" : ""}>3. Verifikasi</span>
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Email</label>
            <input type="email" className="w-full border p-2 rounded" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">Password</label>
            <input type="password" className="w-full border p-2 rounded" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button onClick={nextStep} disabled={!email || !password} className="w-full bg-green-600 text-white p-2 rounded mt-4 disabled:bg-gray-400">
            Lanjut
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-gray-700 mb-1">Nama Lengkap (Sesuai KTP)</label>
            <input type="text" className="w-full border p-2 rounded" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label className="block text-gray-700 mb-1">NIK KTP (16 Digit)</label>
            <input type="text" maxLength={16} className="w-full border p-2 rounded" value={nik} onChange={(e) => setNik(e.target.value)} />
          </div>
          <div className="flex space-x-2 mt-4">
            <button onClick={prevStep} className="w-1/3 bg-gray-200 text-gray-700 p-2 rounded">Kembali</button>
            <button onClick={nextStep} disabled={!nama || nik.length !== 16} className="w-2/3 bg-green-600 text-white p-2 rounded disabled:bg-gray-400">Lanjut</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 p-6 text-center rounded-lg">
            <label className="block text-gray-700 font-medium mb-2">Unggah Foto Fisik KTP</label>
            <input type="file" accept="image/*" className="w-full text-sm text-gray-500" onChange={(e) => setKtpFile(e.target.files ? e.target.files[0] : null)} />
          </div>
          <div className="flex space-x-2 mt-4">
            <button onClick={prevStep} className="w-1/3 bg-gray-200 text-gray-700 p-2 rounded">Kembali</button>
            <button onClick={handleSubmitFinal} disabled={loading || !ktpFile} className="w-2/3 bg-green-700 text-white p-2 rounded disabled:bg-gray-400">
              {loading ? 'Memproses...' : 'Kirim Pendaftaran'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}