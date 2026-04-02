import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle, Shield, Zap, ArrowRight } from 'lucide-react';

const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-black text-white selection:bg-emerald-500 selection:text-black">
      {/* Hero Section */}
      <nav className="fixed top-0 w-full z-50 bg-black/50 backdrop-blur-md border-b border-emerald-900/20">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <span className="font-black text-black text-xl">L</span>
            </div>
            <span className="text-2xl font-black tracking-tighter text-emerald-400">LuminaAbsensi</span>
          </div>
          <Link 
            to="/login" 
            className="px-6 py-2.5 rounded-full bg-emerald-500 text-black font-bold hover:bg-emerald-400 transition-all duration-300 shadow-xl shadow-emerald-500/20"
          >
            Masuk ke Aplikasi
          </Link>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-6xl lg:text-8xl font-black leading-[0.9] tracking-tighter mb-8 bg-gradient-to-r from-emerald-400 to-emerald-600 bg-clip-text text-transparent">
                REVOLUSI <br /> ABSENSI <br /> DIGITAL.
              </h1>
              <p className="text-xl text-emerald-100/60 leading-relaxed mb-10 max-w-lg">
                LuminaAbsensi hadir untuk mendefinisikan ulang cara sekolah mengelola kehadiran. 
                Cepat, aman, dan transparan untuk guru maupun siswa.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link 
                  to="/login" 
                  className="px-8 py-4 rounded-2xl bg-emerald-500 text-black font-black text-lg flex items-center gap-3 hover:scale-105 transition-transform shadow-2xl shadow-emerald-500/40"
                >
                  Mulai Sekarang <ArrowRight className="w-6 h-6" />
                </Link>
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-emerald-500/20 blur-3xl rounded-full animate-pulse" />
              <div className="relative bg-emerald-900/10 border border-emerald-500/20 rounded-[40px] p-8 backdrop-blur-xl">
                <div className="space-y-6">
                  {[
                    { icon: Shield, title: "Keamanan Terjamin", desc: "Data tersimpan aman di cloud dengan enkripsi mutakhir." },
                    { icon: Zap, title: "Real-time Update", desc: "Rekapitulasi instan tanpa perlu input manual yang membosankan." },
                    { icon: CheckCircle, title: "Mudah Digunakan", desc: "Antarmuka intuitif yang dirancang untuk efisiensi maksimal." }
                  ].map((feature, i) => (
                    <div key={i} className="flex gap-6 p-6 rounded-3xl bg-black/40 border border-emerald-900/30 hover:border-emerald-500/50 transition-colors">
                      <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center shrink-0">
                        <feature.icon className="w-8 h-8 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-emerald-500 mb-1">{feature.title}</h3>
                        <p className="text-emerald-100/40">{feature.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-emerald-900/20 py-12 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2 opacity-50">
            <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center">
              <span className="font-black text-black text-xs">L</span>
            </div>
            <span className="text-lg font-black tracking-tighter">LuminaAbsensi</span>
          </div>
          <p className="text-emerald-100/30 text-sm">
            © 2026 LuminaAbsensi. Dibuat dengan dedikasi untuk pendidikan Indonesia.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
