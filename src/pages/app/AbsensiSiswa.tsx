import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../AuthContext';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { CheckCircle, Clock, AlertCircle, XCircle, Search, Loader2 } from 'lucide-react';

const AbsensiSiswa: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua');

  const today = format(new Date(), 'yyyy-MM-dd');

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Fetch Students
        const { data: studentData } = await supabase.from('students').select('*').order('name');
        setStudents(studentData || []);

        // 2. Fetch Today's Attendance
        const { data: attendanceData } = await supabase
          .from('student_attendance')
          .select('*')
          .eq('date', today);

        const attendanceMap: Record<string, string> = {};
        attendanceData?.forEach(record => {
          attendanceMap[record.student_id] = record.status;
        });
        setAttendance(attendanceMap);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [today]);

  const handleAbsen = async (studentId: string, status: string) => {
    if (!user) return;
    setSubmitting(studentId);

    try {
      // Check if already exists
      const { data: existing } = await supabase
        .from('student_attendance')
        .select('id')
        .eq('student_id', studentId)
        .eq('date', today)
        .single();

      if (existing) {
        await supabase
          .from('student_attendance')
          .update({ status, teacher_id: user.id })
          .eq('id', existing.id);
      } else {
        await supabase
          .from('student_attendance')
          .insert({
            student_id: studentId,
            teacher_id: user.id,
            date: today,
            status: status
          });
      }

      setAttendance(prev => ({ ...prev, [studentId]: status }));
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setSubmitting(null);
    }
  };

  const classes = ['Semua', ...new Set(students.map(s => s.class))];
  const filteredStudents = students.filter(s => 
    (selectedClass === 'Semua' || s.class === selectedClass) &&
    (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.nisn.includes(searchTerm))
  );

  if (loading) return <div className="text-emerald-500 font-bold animate-pulse">Memuat data siswa...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Absensi Siswa</h1>
        <p className="text-emerald-100/40">Input kehadiran siswa untuk hari ini, {format(new Date(), 'EEEE, d MMMM yyyy', { locale: id })}</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-emerald-900/10 border border-emerald-500/20 p-6 rounded-3xl backdrop-blur-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
          <input 
            type="text" 
            placeholder="Cari Nama atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-3 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-emerald-100/40 text-sm font-bold uppercase tracking-widest">Kelas:</span>
          <select 
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="bg-black/40 border border-emerald-900/30 rounded-xl py-2 px-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          >
            {classes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-500/10 border-b border-emerald-500/20">
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">NISN</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Nama Siswa</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest text-center">Status Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/20">
              {filteredStudents.length > 0 ? filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-emerald-500/5 transition-colors group">
                  <td className="p-6 font-mono text-emerald-100/60">{student.nisn}</td>
                  <td className="p-6">
                    <p className="font-bold text-white group-hover:text-emerald-400 transition-colors">{student.name}</p>
                    <p className="text-xs text-emerald-100/30 font-bold uppercase tracking-wider">{student.class}</p>
                  </td>
                  <td className="p-6">
                    <div className="flex items-center justify-center gap-2">
                      {[
                        { status: 'hadir', color: 'bg-emerald-500', icon: CheckCircle },
                        { status: 'izin', color: 'bg-blue-500', icon: Clock },
                        { status: 'sakit', color: 'bg-orange-500', icon: AlertCircle },
                        { status: 'alpa', color: 'bg-red-500', icon: XCircle },
                      ].map((item) => (
                        <button
                          key={item.status}
                          disabled={submitting === student.id}
                          onClick={() => handleAbsen(student.id, item.status)}
                          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 flex items-center gap-2 ${
                            attendance[student.id] === item.status 
                              ? `${item.color} text-black shadow-lg shadow-${item.color.split('-')[1]}-500/20` 
                              : `bg-black/40 text-emerald-100/30 hover:text-white border border-emerald-900/30`
                          }`}
                        >
                          {submitting === student.id && attendance[student.id] === item.status ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <item.icon className="w-3 h-3" />
                          )}
                          {item.status}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={3} className="p-10 text-center text-emerald-100/30 font-bold italic">
                    Tidak ada data siswa ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AbsensiSiswa;
