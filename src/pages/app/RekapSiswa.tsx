import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Search, Filter, Download, Calendar } from 'lucide-react';

const RekapSiswa: React.FC = () => {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    const fetchRecords = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('student_attendance')
          .select(`
            *,
            students (name, nisn, class),
            profiles (full_name)
          `)
          .eq('date', selectedDate);

        if (error) throw error;
        setRecords(data || []);
      } catch (error) {
        console.error('Error fetching records:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, [selectedDate]);

  const filteredRecords = records.filter(r => 
    r.students.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.students.nisn.includes(searchTerm)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'hadir': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'izin': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'sakit': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'alpa': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-emerald-400 tracking-tight">Rekap Absensi Siswa</h1>
          <p className="text-emerald-100/40">Melihat riwayat kehadiran siswa berdasarkan tanggal.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 text-black font-black hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20">
          <Download className="w-5 h-5" />
          Ekspor PDF
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-4 bg-emerald-900/10 border border-emerald-500/20 p-6 rounded-3xl backdrop-blur-sm">
        <div className="relative md:col-span-2">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
          <input 
            type="text" 
            placeholder="Cari Nama atau NISN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-3 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-500/50" />
          <input 
            type="date" 
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-black/40 border border-emerald-900/30 rounded-2xl py-3 pl-12 pr-4 text-emerald-100 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      <div className="bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-500/10 border-b border-emerald-500/20">
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Siswa</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Kelas</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Status</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Diabsen Oleh</th>
                <th className="p-6 text-xs font-bold text-emerald-500 uppercase tracking-widest">Waktu Input</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/20">
              {loading ? (
                <tr><td colSpan={5} className="p-10 text-center text-emerald-500 animate-pulse font-bold">Memuat data...</td></tr>
              ) : filteredRecords.length > 0 ? filteredRecords.map((record) => (
                <tr key={record.id} className="hover:bg-emerald-500/5 transition-colors">
                  <td className="p-6">
                    <p className="font-bold text-white">{record.students.name}</p>
                    <p className="text-xs text-emerald-100/30 font-mono">{record.students.nisn}</p>
                  </td>
                  <td className="p-6 text-emerald-100/60 font-medium">{record.students.class}</td>
                  <td className="p-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getStatusColor(record.status)}`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="p-6 text-emerald-100/60">{record.profiles?.full_name || 'System'}</td>
                  <td className="p-6 text-emerald-100/30 text-sm font-mono">
                    {format(new Date(record.created_at), 'HH:mm:ss')}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-emerald-100/30 font-bold italic">
                    Tidak ada data absensi untuk tanggal ini.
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

export default RekapSiswa;
