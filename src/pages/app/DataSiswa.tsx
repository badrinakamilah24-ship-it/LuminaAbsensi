import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Search, Trash2, Edit2, X, Check, Loader2 } from 'lucide-react';

const DataSiswa: React.FC = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '',
    nisn: '',
    name: '',
    class: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    const { data } = await supabase.from('students').select('*').order('name');
    setStudents(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (formData.id) {
        await supabase.from('students').update({
          nisn: formData.nisn,
          name: formData.name,
          class: formData.class
        }).eq('id', formData.id);
      } else {
        await supabase.from('students').insert({
          nisn: formData.nisn,
          name: formData.name,
          class: formData.class
        });
      }
      setIsModalOpen(false);
      setFormData({ id: '', nisn: '', name: '', class: '' });
      fetchStudents();
    } catch (error) {
      console.error('Error saving student:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data siswa ini?')) return;
    await supabase.from('students').delete().eq('id', id);
    fetchStudents();
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.nisn.includes(searchTerm) ||
    s.class.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Data Master Siswa</h1>
          <p className="text-emerald-100/40">Kelola informasi siswa untuk keperluan absensi.</p>
        </div>
        <button 
          onClick={() => {
            setFormData({ id: '', nisn: '', name: '', class: '' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 text-black font-black hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
        >
          <Plus className="w-5 h-5" />
          Tambah Siswa
        </button>
      </div>

      <div className="bg-emerald-900/10 border border-emerald-500/20 p-6 rounded-3xl backdrop-blur-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
          <input 
            type="text" 
            placeholder="Cari Nama, NISN, atau Kelas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-3 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-500/10 border-b border-emerald-500/20">
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">NISN</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Nama Lengkap</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Kelas</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/20">
              {loading ? (
                <tr><td colSpan={4} className="p-10 text-center text-emerald-500 animate-pulse font-bold">Memuat data...</td></tr>
              ) : filteredStudents.length > 0 ? filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-emerald-500/5 transition-colors">
                  <td className="p-6 font-mono text-emerald-100/60">{student.nisn}</td>
                  <td className="p-6 font-bold text-white">{student.name}</td>
                  <td className="p-6 text-emerald-100/60">{student.class}</td>
                  <td className="p-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => {
                          setFormData(student);
                          setIsModalOpen(true);
                        }}
                        className="p-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white transition-all"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(student.id)}
                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-emerald-100/30 font-bold italic">
                    Belum ada data siswa.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-emerald-500/20 rounded-[40px] w-full max-w-lg p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-emerald-400 uppercase tracking-tight">
                {formData.id ? 'Edit Siswa' : 'Tambah Siswa'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full hover:bg-emerald-900/20 text-emerald-100/30">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">NISN</label>
                <input 
                  type="text" 
                  required
                  value={formData.nisn}
                  onChange={(e) => setFormData({...formData, nisn: e.target.value})}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 px-6 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Contoh: 0012345678"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 px-6 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Nama Lengkap Siswa"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Kelas</label>
                <input 
                  type="text" 
                  required
                  value={formData.class}
                  onChange={(e) => setFormData({...formData, class: e.target.value})}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 px-6 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Contoh: XII IPA 1"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-8 py-4 rounded-2xl bg-emerald-900/10 text-emerald-100/50 font-bold hover:bg-emerald-900/20 transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-8 py-4 rounded-2xl bg-emerald-500 text-black font-black hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataSiswa;
