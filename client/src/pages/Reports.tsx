import React, { useState, useEffect, useRef } from 'react';
import { Download, FileText, TrendingUp, TrendingDown, DollarSign, PiggyBank } from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

export default function Reports() {
  const [summary,   setSummary]   = useState({ totalIncome: 0, totalExpense: 0, balance: 0, savingRate: 0 });
  const [trendData, setTrendData] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sRes, tRes] = await Promise.all([api.get('/reports/summary'), api.get('/reports/trend')]);
      setSummary(sRes.data);
      setTrendData(tRes.data);
    } catch { toast.error('Gagal memuat laporan'); }
    finally { setLoading(false); }
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    try {
      const canvas  = await html2canvas(reportRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf     = new jsPDF('p', 'mm', 'a4');
      const pdfW    = pdf.internal.pageSize.getWidth();
      pdf.addImage(imgData, 'PNG', 0, 0, pdfW, (canvas.height * pdfW) / canvas.width);
      pdf.save('FinTrack-Laporan.pdf');
      toast.success('PDF berhasil diunduh');
    } catch { toast.error('Gagal export PDF'); }
  };

  const handleExportExcel = async () => {
    try {
      const res = await api.get('/reports/export/excel', { responseType: 'blob' });
      const url  = URL.createObjectURL(new Blob([res.data]));
      const a    = Object.assign(document.createElement('a'), { href: url, download: `Laporan_${new Date().toISOString().split('T')[0]}.xlsx` });
      document.body.appendChild(a); a.click(); a.remove();
      toast.success('Excel berhasil diunduh');
    } catch { toast.error('Gagal export Excel'); }
  };

  const statCards = [
    { label: 'Pemasukan',    value: summary.totalIncome,  icon: TrendingUp,   color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
    { label: 'Pengeluaran',  value: summary.totalExpense, icon: TrendingDown, color: 'text-red-500',     bg: 'bg-red-50 dark:bg-red-950/40' },
    { label: 'Saldo Bersih', value: summary.balance,      icon: DollarSign,   color: 'text-blue-500',    bg: 'bg-blue-50 dark:bg-blue-950/40' },
    { label: 'Saving Rate',  value: null,                 icon: PiggyBank,    color: 'text-purple-500',  bg: 'bg-purple-50 dark:bg-purple-950/40', pct: summary.savingRate },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Laporan Keuangan</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Ringkasan aktivitas keuangan Anda</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button onClick={handleExportPDF}
            className="flex items-center gap-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm flex-1 sm:flex-none justify-center"
          >
            <FileText className="h-4 w-4 text-red-500" /> PDF
          </button>
          <button onClick={handleExportExcel}
            className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/40 px-3 py-2 rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors text-sm flex-1 sm:flex-none justify-center"
          >
            <Download className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div ref={reportRef} className="space-y-5">
          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {statCards.map(card => (
              <div key={card.label} className={`${card.bg} p-4 sm:p-5 rounded-2xl border border-transparent`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">{card.label}</p>
                  <card.icon className={`h-4 w-4 ${card.color} flex-shrink-0`} />
                </div>
                <p className={`text-base sm:text-xl font-bold ${card.color}`}>
                  {card.pct !== undefined ? `${card.pct}%` : `Rp ${card.value!.toLocaleString('id-ID')}`}
                </p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-5">Tren 12 Bulan Terakhir</h3>
            <div className="h-56 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(107,114,128,0.1)" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} dy={8} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 11 }} width={60} tickFormatter={v => `${(v / 1000000).toFixed(0)}Jt`} />
                  <Tooltip
                    formatter={(v: number) => `Rp ${v.toLocaleString('id-ID')}`}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.12)', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                  <Line type="monotone" dataKey="Pemasukan"   stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  <Line type="monotone" dataKey="Pengeluaran" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
