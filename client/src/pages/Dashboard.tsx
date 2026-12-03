import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import Skeleton from '../components/ui/Skeleton';
import { Award, Trophy, Star, Target, TrendingUp, TrendingDown, DollarSign, PiggyBank, Receipt } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, balance: 0, savingRate: 0 });
  const [trendData, setTrendData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [sumRes, trendRes, txRes] = await Promise.all([
        api.get('/reports/summary'),
        api.get('/reports/trend'),
        api.get('/transactions'),
      ]);
      setSummary(sumRes.data);
      setTrendData(trendRes.data.slice(-6));
      setRecentTransactions(txRes.data.slice(0, 5));
    } catch {
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      label: 'Total Pemasukan',
      value: `Rp ${summary.totalIncome.toLocaleString('id-ID')}`,
      icon: TrendingUp,
      color: 'text-emerald-500',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      border: 'border-emerald-100 dark:border-emerald-900/40',
    },
    {
      label: 'Total Pengeluaran',
      value: `Rp ${summary.totalExpense.toLocaleString('id-ID')}`,
      icon: TrendingDown,
      color: 'text-red-500',
      bg: 'bg-red-50 dark:bg-red-950/40',
      border: 'border-red-100 dark:border-red-900/40',
    },
    {
      label: 'Saldo Bersih',
      value: `Rp ${summary.balance.toLocaleString('id-ID')}`,
      icon: DollarSign,
      color: 'text-blue-500',
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      border: 'border-blue-100 dark:border-blue-900/40',
    },
    {
      label: 'Saving Rate',
      value: `${summary.savingRate ?? 0}%`,
      icon: PiggyBank,
      color: 'text-purple-500',
      bg: 'bg-purple-50 dark:bg-purple-950/40',
      border: 'border-purple-100 dark:border-purple-900/40',
    },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
              <Skeleton className="h-3 w-1/2 mb-3" />
              <Skeleton className="h-6 w-3/4" />
            </div>
          ))}
        </div>
        <div className="bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
          <Skeleton className="h-5 w-1/3 mb-4" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Halo kembali, <span className="font-semibold text-gray-900 dark:text-white">{user?.name}</span>! 👋
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`${card.bg} ${card.border} border p-4 sm:p-5 rounded-2xl transition-all hover:shadow-sm`}
          >
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400 leading-tight">{card.label}</p>
              <card.icon className={`h-4 w-4 ${card.color} flex-shrink-0`} />
            </div>
            <p className={`text-base sm:text-xl font-bold ${card.color} leading-tight`}>{card.value}</p>
          </div>
        ))}
      </div>

      {/* Chart + Achievements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-5">
            Arus Kas — 6 Bulan Terakhir
          </h3>
          <div className="h-56 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(107,114,128,0.1)" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 11 }}
                  dy={8}
                />
                <YAxis hide />
                <Tooltip
                  formatter={(value: number) => `Rp ${value.toLocaleString('id-ID')}`}
                  contentStyle={{
                    borderRadius: '12px',
                    border: 'none',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                <Line type="monotone" dataKey="Pemasukan" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="Pengeluaran" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Achievements */}
        <div className="bg-white dark:bg-gray-900 p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" /> Pencapaian
            </h3>
            <span className="text-xs text-primary font-medium bg-blue-50 dark:bg-blue-950/50 px-2 py-1 rounded-full">Lv. 3</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: Star, label: 'Raja Hemat', color: 'amber', filled: true },
              { icon: Award, label: 'Konsisten', color: 'blue', filled: true },
              { icon: Target, label: 'Miliarder', color: 'gray', filled: false },
            ].map((badge) => (
              <div
                key={badge.label}
                className={`flex flex-col items-center p-2.5 rounded-xl border text-center transition-all ${
                  badge.filled
                    ? `bg-${badge.color}-50 dark:bg-${badge.color}-950/20 border-${badge.color}-100 dark:border-${badge.color}-900/30`
                    : 'bg-gray-50 dark:bg-gray-800 border-gray-100 dark:border-gray-700 opacity-40 grayscale'
                }`}
              >
                <div className={`w-9 h-9 rounded-full flex items-center justify-center mb-1.5 bg-${badge.color}-100 dark:bg-${badge.color}-900/40`}>
                  <badge.icon className={`h-4 w-4 text-${badge.color}-500 ${badge.filled && badge.color === 'amber' ? 'fill-amber-500' : ''}`} />
                </div>
                <p className="text-[10px] font-bold text-gray-900 dark:text-white leading-tight">{badge.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Transaksi Terbaru</h3>
        </div>
        {recentTransactions.length === 0 ? (
          <div className="py-12 text-center text-gray-400 dark:text-gray-500">
            <Receipt className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">Belum ada transaksi</p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50 dark:divide-gray-800">
            {recentTransactions.map((tx: any) => (
              <li
                key={tx.id}
                className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0"
                    style={{ backgroundColor: `${tx.category?.color ?? '#6b7280'}20` }}
                  >
                    {tx.category?.icon ?? '📌'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{tx.description || tx.category?.name || '-'}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold flex-shrink-0 ${
                    tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'} Rp {Number(tx.amount).toLocaleString('id-ID')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}


