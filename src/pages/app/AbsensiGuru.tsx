import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../AuthContext';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

const AbsensiGuru: React.FC = () => {
  const { user, profile } = useAuth();
  const [attendance, setAttendance] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const checkAttendance = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('teacher_attendance')
          .select('*')
          .eq('teacher_id', user.id)
          .eq('date', today)
          .single();

        if (data) setAttendance(data);
      } catch (error) {
        console.error('Error checking attendance:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAttendance();
  }, [user, today]);

  const handleAbsen = async (status: 'hadir' | 'izin' | 'sakit') => {
    if (!user) return;
    setSubmitting(true);
    setMessage(null);

    try {
      const { error } = await supabase
        .from('teacher_attendance')
        .insert({
          teacher_id: user.id,
          date: today,
          status: status,
          time: format(new Date(), 'HH:mm:ss')
        });

      if (error) throw error;

      setAttendance({ status, time: format(new Date(), 'HH:mm:ss') });
      setMessage({ type: 'success', text: `Berhasil melakukan absensi: ${status.toUpperCase()}` });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Gagal melakukan absensi.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-emerald-500 font-bold animate-pulse">Memeriksa status absensi...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-black text-emerald-400 tracking-tight mb-2">Absensi Mandiri</h1>
        <p className="text-emerald-100/40">Halo {profile?.full_name}, silakan lakukan absensi hari ini.</p>
        <p className="text-emerald-500 font-bold mt-2">{format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}</p>
      </div>

      {message && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-2xl border flex items-center gap-3 ${
            message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-500'
          }`}
        >
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-bold">{message.text}</span>
        </motion.div>
      )}

      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] p-10 backdrop-blur-xl">
        {attendance ? (
          <div className="text-center space-y-6">
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-500/50">
              <CheckCircle className="w-12 h-12 text-emerald-500" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white">Sudah Absen!</h2>
              <p className="text-emerald-100/40 mt-1">Terima kasih telah melakukan absensi tepat waktu.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
              <div className="p-4 rounded-2xl bg-black/40 border border-emerald-900/30">
                <p className="text-xs text-emerald-100/30 font-bold uppercase">Status</p>
                <p className="text-emerald-400 font-black capitalize">{attendance.status}</p>
              </div>
              <div className="p-4 rounded-2xl bg-black/40 border border-emerald-900/30">
                <p className="text-xs text-emerald-100/30 font-bold uppercase">Waktu</p>
                <p className="text-emerald-400 font-black">{attendance.time.substring(0, 5)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            <div className="flex flex-col items-center gap-4">
              <Clock className="w-16 h-16 text-emerald-500 animate-pulse" />
              <div className="text-center">
                <h2 className="text-2xl font-black text-white">Pilih Status Kehadiran</h2>
                <p className="text-emerald-100/40">Klik salah satu tombol di bawah ini untuk absen.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { status: 'hadir', color: 'bg-emerald-500', hover: 'hover:bg-emerald-400', icon: CheckCircle },
                { status: 'izin', color: 'bg-blue-500', hover: 'hover:bg-blue-400', icon: Clock },
                { status: 'sakit', color: 'bg-orange-500', hover: 'hover:bg-orange-400', icon: AlertCircle },
              ].map((item) => (
                <button
                  key={item.status}
                  disabled={submitting}
                  onClick={() => handleAbsen(item.status as any)}
                  className={`group relative overflow-hidden p-8 rounded-3xl ${item.color} text-black transition-all duration-300 transform hover:-translate-y-2 disabled:opacity-50 disabled:transform-none`}
                >
                  <div className="relative z-10 flex flex-col items-center gap-3">
                    <item.icon className="w-10 h-10" />
                    <span className="text-xl font-black uppercase tracking-widest">{item.status}</span>
                  </div>
                  <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}
            </div>
            
            {submitting && (
              <div className="flex items-center justify-center gap-2 text-emerald-500 font-bold">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Memproses absensi...</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AbsensiGuru;
