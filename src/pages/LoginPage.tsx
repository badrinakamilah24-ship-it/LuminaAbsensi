import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'motion/react';
import { Mail, Lock, LogIn, Loader2, AlertCircle } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      // Check if profile exists, if not create one (for first time users)
      // This is a simplified logic for the demo
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (!profile) {
          // Check if this is the first user
          const { count } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
          
          const role = count === 0 ? 'admin' : 'guru';
          
          await supabase.from('profiles').insert({
            id: data.user.id,
            email: data.user.email,
            full_name: data.user.user_metadata.full_name || data.user.email?.split('@')[0],
            role: role
          });
        }
      }

      navigate('/app/dashboard');
    } catch (err: any) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6 bg-[radial-gradient(circle_at_center,rgba(5,150,105,0.1)_0%,transparent_70%)]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[32px] p-10 backdrop-blur-xl shadow-2xl">
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-6">
              <LogIn className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Selamat Datang</h1>
            <p className="text-emerald-100/40 text-sm mt-2">Masuk ke dashboard LuminaAbsensi</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-start gap-3 text-red-500 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="nama@sekolah.id"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-emerald-500 uppercase tracking-widest ml-1">Kata Sandi</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-4 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-emerald-900 disabled:text-emerald-100/30 text-black font-black py-4 rounded-2xl transition-all duration-300 flex items-center justify-center gap-3 shadow-xl shadow-emerald-500/20"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Masuk'}
            </button>
          </form>

          <div className="mt-10 text-center">
            <p className="text-emerald-100/30 text-xs">
              Belum punya akun? Hubungi Admin Sekolah untuk pendaftaran.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
