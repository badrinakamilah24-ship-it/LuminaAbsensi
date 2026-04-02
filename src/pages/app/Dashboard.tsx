import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../AuthContext';
import { Users, UserCheck, Calendar, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentTeachers: 0,
    presentStudents: 0,
    attendanceRate: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      try {
        // 1. Total Students
        const { count: studentCount } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });

        // 2. Present Teachers Today
        const { count: teacherCount } = await supabase
          .from('teacher_attendance')
          .select('*', { count: 'exact', head: true })
          .eq('date', today)
          .eq('status', 'hadir');

        // 3. Present Students Today
        const { count: presentStudentCount } = await supabase
          .from('student_attendance')
          .select('*', { count: 'exact', head: true })
          .eq('date', today)
          .eq('status', 'hadir');

        setStats({
          totalStudents: studentCount || 0,
          presentTeachers: teacherCount || 0,
          presentStudents: presentStudentCount || 0,
          attendanceRate: studentCount ? Math.round((presentStudentCount || 0) / studentCount * 100) : 0
        });
      } catch (error) {
        console.error('Error fetching dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Siswa', value: stats.totalStudents, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { title: 'Guru Hadir Hari Ini', value: stats.presentTeachers, icon: UserCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { title: 'Siswa Hadir Hari Ini', value: stats.presentStudents, icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    { title: 'Persentase Kehadiran', value: `${stats.attendanceRate}%`, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-500/10' },
  ];

  if (loading) return <div className="text-emerald-500 font-bold animate-pulse">Memuat data dashboard...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Dashboard Utama</h1>
          <p className="text-emerald-100/40">Ringkasan aktivitas absensi hari ini, {format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
          <Clock className="w-5 h-5 text-emerald-500" />
          <span className="text-emerald-500 font-bold">{format(new Date(), 'HH:mm')} WIB</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="bg-emerald-900/10 border border-emerald-500/20 rounded-3xl p-6 backdrop-blur-sm hover:border-emerald-500/50 transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${card.bg} ${card.color} group-hover:scale-110 transition-transform`}>
                <card.icon className="w-6 h-6" />
              </div>
            </div>
            <h3 className="text-emerald-100/40 text-sm font-bold uppercase tracking-widest">{card.title}</h3>
            <p className="text-4xl font-black text-white mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] p-8">
          <h3 className="text-xl font-bold text-emerald-400 mb-6">Aktivitas Terbaru</h3>
          <div className="space-y-4">
            {/* Placeholder for recent activities */}
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-2xl bg-black/40 border border-emerald-900/30">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                  <UserCheck className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="flex-1">
                  <p className="text-emerald-100 font-medium">Siswa baru saja diabsen oleh Guru</p>
                  <p className="text-xs text-emerald-100/30">2 menit yang lalu</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] p-8">
          <h3 className="text-xl font-bold text-emerald-400 mb-6">Informasi Penting</h3>
          <div className="p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/20 text-emerald-100/60 text-sm leading-relaxed">
            <div className="flex items-center gap-2 text-emerald-500 font-bold mb-3">
              <AlertCircle className="w-5 h-5" />
              <span>Pengingat</span>
            </div>
            Pastikan untuk melakukan absensi mandiri sebelum jam 08:00 WIB setiap harinya. Data absensi siswa harus diselesaikan sebelum jam pelajaran terakhir berakhir.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
