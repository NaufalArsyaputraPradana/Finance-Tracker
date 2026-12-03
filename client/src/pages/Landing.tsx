import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import ThemeToggle from '../components/ui/ThemeToggle';
import {
  ChevronRight, BarChart3, ScanLine, Wallet, Repeat,
  Smartphone, ShieldCheck, ArrowRight, CheckCircle2,
} from 'lucide-react';

export default function Landing() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 overflow-x-hidden font-sans transition-colors duration-300">

      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/85 dark:bg-gray-900/85 backdrop-blur-md shadow-sm border-b border-gray-200/60 dark:border-gray-800 py-3' : 'bg-transparent py-4 sm:py-5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-tr from-primary to-blue-400 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">F</div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-blue-500 bg-clip-text text-transparent">FinTrack</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <Link to="/login" className="hidden sm:block text-sm font-medium text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary transition-colors">
              Masuk
            </Link>
            <Link to="/register" className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-semibold transition-all shadow-md hover:shadow-lg flex items-center gap-1.5">
              Mulai Gratis <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-48 lg:pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-16 bg-grid-pattern">
        {/* Blobs */}
        <div className="absolute inset-0 overflow-hidden -z-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-400/20 dark:bg-blue-600/15 rounded-full blur-3xl animate-pulse" />
          <div className="absolute top-[20%] right-[-10%] w-[35%] h-[55%] bg-emerald-400/10 dark:bg-emerald-600/10 rounded-full blur-3xl" />
        </div>

        {/* Copy */}
        <div className="lg:w-1/2 space-y-6 text-center lg:text-left animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 text-primary text-xs sm:text-sm font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            Aplikasi Keuangan Generasi Baru
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight">
            Kendalikan Uangmu,<br />
            <span className="bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">Kuasai Masa Depan.</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl mx-auto lg:mx-0">
            Catat pengeluaran tanpa ribet dengan AI, kelola banyak rekening sekaligus, dan capai target keuanganmu lebih cepat.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center lg:justify-start">
            <Link to="/register" className="bg-primary hover:bg-blue-600 text-white px-7 py-3.5 rounded-full font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 text-center text-base">
              Coba FinTrack Gratis
            </Link>
            <Link to="/login" className="border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-primary hover:text-primary dark:hover:border-primary dark:hover:text-primary px-7 py-3.5 rounded-full font-semibold transition-all text-center text-base">
              Masuk
            </Link>
          </div>

          <div className="flex items-center gap-4 pt-2 text-sm text-gray-500 dark:text-gray-400 font-medium justify-center lg:justify-start flex-wrap">
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Tanpa Kartu Kredit</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Batal Kapan Saja</div>
            <div className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-emerald-500" /> Install sebagai App</div>
          </div>
        </div>

        {/* Mockup */}
        <div className="lg:w-1/2 relative animate-fade-up animation-delay-200 w-full max-w-sm sm:max-w-md mx-auto lg:mx-0">
          <div className="relative z-10 bg-white/40 dark:bg-gray-800/40 backdrop-blur-xl border border-white/60 dark:border-gray-700/60 p-3 sm:p-4 rounded-3xl shadow-2xl animate-float">
            <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="bg-gray-50 dark:bg-gray-800/60 px-4 py-2.5 border-b border-gray-100 dark:border-gray-800 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
              </div>
              <div className="p-4 sm:p-5 space-y-5">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Saldo</p>
                    <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-0.5">Rp 12.500.000</p>
                  </div>
                  <div className="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full text-xs font-semibold">+15% Bulan ini</div>
                </div>
                <div className="flex gap-3">
                  {[Wallet, BarChart3].map((Icon, i) => (
                    <div key={i} className="flex-1 bg-gray-50 dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                      <div className={`w-7 h-7 rounded-full ${i === 0 ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-emerald-100 dark:bg-emerald-900/50'} flex items-center justify-center mb-2`}>
                        <Icon className={`h-3.5 w-3.5 ${i === 0 ? 'text-primary' : 'text-emerald-500'}`} />
                      </div>
                      <div className="h-2 w-14 bg-gray-200 dark:bg-gray-700 rounded mb-1.5" />
                      <div className="h-3 w-20 bg-gray-300 dark:bg-gray-600 rounded" />
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Transaksi Terakhir</p>
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex justify-between items-center p-2.5 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700" />
                        <div className="space-y-1">
                          <div className="h-2 w-16 bg-gray-200 dark:bg-gray-600 rounded" />
                          <div className="h-1.5 w-10 bg-gray-100 dark:bg-gray-700 rounded" />
                        </div>
                      </div>
                      <div className="h-3 w-14 bg-gray-200 dark:bg-gray-600 rounded" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Floating badge */}
          <div className="absolute -left-4 sm:-left-10 top-16 bg-white dark:bg-gray-900 p-3 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 animate-float animation-delay-300 z-20 hidden sm:block">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center text-emerald-500"><ScanLine className="w-4 h-4" /></div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Struk Terdeteksi</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">Rp 150.000</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 animate-fade-up">
            <p className="text-primary text-xs sm:text-sm font-semibold tracking-widest uppercase mb-3">Fitur Unggulan</p>
            <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">Mencatat keuangan semudah tersenyum</h2>
            <p className="text-gray-500 dark:text-gray-400">FinTrack dilengkapi fitur cerdas yang didesain untuk menghemat waktu Anda.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            {[
              { icon: ScanLine,  color: 'text-purple-500',  bg: 'bg-purple-50 dark:bg-purple-500/10',  title: 'Scan Struk (OCR)', desc: 'Foto struk belanja, biarkan AI mendeteksi nominalnya secara otomatis.' },
              { icon: Wallet,    color: 'text-blue-500',    bg: 'bg-blue-50 dark:bg-blue-500/10',      title: 'Multi-Rekening',  desc: 'Pisahkan saldo BCA, GoPay, OVO, dan Dompet Tunai dalam satu aplikasi.' },
              { icon: Repeat,    color: 'text-orange-500',  bg: 'bg-orange-50 dark:bg-orange-500/10',  title: 'Transaksi Rutin', desc: 'Jadwalkan tagihan bulanan, sistem mencatat otomatis setiap periodenya.' },
              { icon: BarChart3, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10',title: 'Grafik & Laporan', desc: 'Visualisasikan arus kas dengan grafik interaktif. Export ke Excel atau PDF.' },
              { icon: Smartphone,color: 'text-pink-500',    bg: 'bg-pink-50 dark:bg-pink-500/10',      title: 'Install sebagai App', desc: 'Install ke layar beranda HP (Android/iOS) layaknya aplikasi native.' },
              { icon: ShieldCheck,color:'text-indigo-500',  bg: 'bg-indigo-50 dark:bg-indigo-500/10',  title: 'Aman & Privat',  desc: 'Data dienkripsi dengan JWT Authentication berstandar industri.' },
            ].map((f, i) => (
              <div key={i} className="p-6 sm:p-8 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700/50 hover:bg-white dark:hover:bg-gray-800 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300">
                <div className={`w-12 h-12 rounded-2xl ${f.bg} ${f.color} flex items-center justify-center mb-5`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it Works ────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[100px] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-4xl font-bold mb-3">Cara Kerja FinTrack</h2>
            <p className="text-gray-400">Mulai kelola keuangan hanya dalam 3 langkah mudah.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 relative">
            <div className="hidden sm:block absolute top-10 left-[18%] right-[18%] h-0.5 bg-gradient-to-r from-blue-500/0 via-blue-500/50 to-blue-500/0" />
            {[
              { step: '1', title: 'Buat Akun',         desc: 'Daftar gratis kurang dari 1 menit, tanpa kartu kredit.' },
              { step: '2', title: 'Catat Pengeluaran',  desc: 'Gunakan Scan Struk AI atau Import CSV untuk kepraktisan.' },
              { step: '3', title: 'Capai Tujuan',       desc: 'Pantau grafik budget dan hemat lebih banyak setiap bulan.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-20 h-20 mx-auto bg-gray-800 border-4 border-gray-900 rounded-full flex items-center justify-center text-2xl font-extrabold text-primary mb-5 shadow-xl relative z-10">{item.step}</div>
                <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <section className="py-16 sm:py-24 bg-white dark:bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-primary to-blue-600 rounded-3xl p-8 sm:p-14 text-center text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <h2 className="text-2xl sm:text-4xl font-bold mb-4 relative z-10">Siap mengubah cara Anda mengelola uang?</h2>
            <p className="text-blue-100 sm:text-lg mb-8 max-w-xl mx-auto relative z-10">Bergabung bersama ribuan pengguna yang telah mencapai kebebasan finansial dengan FinTrack.</p>
            <Link to="/register" className="relative z-10 inline-flex items-center gap-2 bg-white text-primary px-8 py-3.5 rounded-full font-bold hover:bg-gray-50 transition-all hover:shadow-xl hover:-translate-y-0.5">
              Daftar Sekarang <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="bg-gray-50 dark:bg-gray-950 py-10 border-t border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold shadow-sm">F</div>
            <span className="text-lg font-bold text-gray-900 dark:text-white">FinTrack.</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            &copy; {new Date().getFullYear()} Finance Tracker App — Dibuat dengan ❤️ untuk portofolio.
          </p>
          <div className="flex gap-5 text-sm font-medium text-gray-500 dark:text-gray-400">
            <a href="#" className="hover:text-primary transition-colors">Privasi</a>
            <a href="#" className="hover:text-primary transition-colors">Syarat</a>
            <a href="#" className="hover:text-primary transition-colors">Kontak</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
