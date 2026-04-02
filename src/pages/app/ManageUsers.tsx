import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Search, UserCog, Shield, User, Edit2, X, Check, Loader2 } from 'lucide-react';

const ManageUsers: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '',
    full_name: '',
    role: 'guru'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('full_name');
    setUsers(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await supabase.from('profiles').update({
        full_name: formData.full_name,
        role: formData.role
      }).eq('id', formData.id);

      setIsModalOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Kelola Pengguna</h1>
        <p className="text-emerald-100/40">Atur hak akses dan profil guru di aplikasi.</p>
      </div>

      <div className="bg-emerald-900/10 border border-emerald-500/20 p-6 rounded-3xl backdrop-blur-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
          <input 
            type="text" 
            placeholder="Cari Nama atau Email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-3 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center p-10 text-emerald-500 font-bold animate-pulse">Memuat data pengguna...</div>
        ) : filteredUsers.length > 0 ? filteredUsers.map((user) => (
          <div key={user.id} className="bg-emerald-900/10 border border-emerald-500/20 rounded-[32px] p-8 backdrop-blur-sm hover:border-emerald-500/50 transition-all duration-300 group">
            <div className="flex items-start justify-between mb-6">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                {user.role === 'admin' ? <Shield className="w-7 h-7 text-emerald-500" /> : <User className="w-7 h-7 text-emerald-500" />}
              </div>
              <button 
                onClick={() => {
                  setFormData({ id: user.id, full_name: user.full_name, role: user.role });
                  setIsModalOpen(true);
                }}
                className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-black transition-all"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-1">{user.full_name}</h3>
            <p className="text-emerald-100/40 text-xs font-mono mb-4">{user.email}</p>
            
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                user.role === 'admin' ? 'text-purple-500 bg-purple-500/10 border-purple-500/20' : 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
              }`}>
                {user.role}
              </span>
            </div>
          </div>
        )) : (
          <div className="col-span-full text-center p-10 text-emerald-100/30 font-bold italic">
            Tidak ada pengguna ditemukan.
          </div>
        )}
      </div>

      {/* Modal Edit User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-emerald-500/20 rounded-[40px] w-full max-w-lg p-10 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-emerald-400 uppercase tracking-tight">Edit Profil User</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-full hover:bg-emerald-900/20 text-emerald-100/30">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 px-6 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="Nama Lengkap Guru"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Role / Hak Akses</label>
                <div className="grid grid-cols-2 gap-4">
                  {['admin', 'guru'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setFormData({...formData, role: r})}
                      className={`py-4 rounded-2xl font-bold uppercase tracking-widest text-xs transition-all border ${
                        formData.role === r 
                          ? 'bg-emerald-500 text-black border-emerald-500 shadow-lg shadow-emerald-500/20' 
                          : 'bg-black/40 text-emerald-100/30 border-emerald-900/30 hover:border-emerald-500/50'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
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
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
