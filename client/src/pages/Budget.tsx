import React, { useState, useEffect } from 'react';
import { Plus, Trash2, AlertCircle, PieChart } from 'lucide-react';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

interface Category { id: string; name: string; color: string; icon: string; }
interface Budget {
  id: string; amount: number; spent: number; remaining: number;
  percentage: number; statusColor: string; category: Category;
}

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Budget() {
  const [budgets,    setBudgets]    = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [form, setForm] = useState({ categoryId: '', amount: '', alertThreshold: '80' });

  const now = new Date();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([api.get('/budgets/status'), api.get('/categories')]);
      setBudgets(bRes.data);
      setCategories(cRes.data.filter((c: any) => c.type === 'expense'));
    } catch { toast.error('Gagal memuat anggaran'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/budgets', {
        categoryId: form.categoryId, amount: Number(form.amount),
        alertThreshold: Number(form.alertThreshold),
        periodMonth: now.getMonth() + 1, periodYear: now.getFullYear(),
      });
      toast.success('Budget ditambahkan');
      setShowModal(false);
      setForm({ categoryId: '', amount: '', alertThreshold: '80' });
      fetchData();
    } catch (err: any) { toast.error(err.response?.data?.message ?? 'Gagal membuat budget'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus budget ini?')) return;
    try { await api.delete(`/budgets/${id}`); toast.success('Budget dihapus'); fetchData(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const totalBudget = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpent  = budgets.reduce((acc, b) => acc + b.spent,  0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Perencanaan Anggaran</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Buat Budget
        </button>
      </div>

      {/* Overview */}
      {!loading && budgets.length > 0 && (
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 mb-4">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Budget</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">Rp {totalBudget.toLocaleString('id-ID')}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Terpakai</p>
              <p className="text-2xl font-bold text-red-500">Rp {totalSpent.toLocaleString('id-ID')}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Sisa</p>
              <p className="text-2xl font-bold text-emerald-500">Rp {(totalBudget - totalSpent).toLocaleString('id-ID')}</p>
            </div>
          </div>
          <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, Math.round((totalSpent / totalBudget) * 100))}%`, backgroundColor: totalSpent > totalBudget ? '#ef4444' : '#3b82f6' }}
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-right">
            {Math.min(100, Math.round((totalSpent / totalBudget) * 100))}% terpakai
          </p>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : budgets.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-primary mb-4">
            <PieChart className="h-8 w-8" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Belum ada budget bulan ini</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Buat batas pengeluaran per kategori agar keuangan lebih terkontrol.</p>
          <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-blue-600 text-sm font-medium">Buat Budget Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {budgets.map(b => (
            <div key={b.id} className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-sm" style={{ backgroundColor: `${b.category.color}18` }}>
                    {b.category.icon}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{b.category.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Sisa: <span className="font-semibold text-gray-900 dark:text-white">Rp {b.remaining.toLocaleString('id-ID')}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 dark:text-gray-400 hidden sm:inline">
                    Rp {b.spent.toLocaleString('id-ID')} / {b.amount.toLocaleString('id-ID')}
                  </span>
                  <button onClick={() => handleDelete(b.id)} className="p-1.5 text-gray-300 dark:text-gray-600 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${b.percentage}%`,
                    backgroundColor: b.statusColor === 'red' ? '#ef4444' : b.statusColor === 'yellow' ? '#f59e0b' : '#10b981',
                  }}
                />
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-medium text-gray-500 dark:text-gray-400">{b.percentage}%</span>
                {b.statusColor === 'red' && (
                  <span className="text-xs text-red-500 font-medium flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Terlampaui!</span>
                )}
                {b.statusColor === 'yellow' && (
                  <span className="text-xs text-amber-500 font-medium flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Mendekati batas</span>
                )}
              </div>
              {/* Mobile spend info */}
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 sm:hidden">
                Rp {b.spent.toLocaleString('id-ID')} / Rp {b.amount.toLocaleString('id-ID')}
              </p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Buat Budget Baru</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className={labelCls}>Kategori Pengeluaran</label>
                <select required value={form.categoryId} onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))} className={inputCls}>
                  <option value="">Pilih Kategori</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>Batas Maksimal (Rp)</label>
                <input type="number" required min="0" value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className={inputCls} placeholder="1000000" />
              </div>
              <div>
                <label className={labelCls}>Batas Peringatan (%)</label>
                <input type="number" required min="1" max="100" value={form.alertThreshold} onChange={e => setForm(p => ({ ...p, alertThreshold: e.target.value }))} className={inputCls} />
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Peringatan kuning jika pemakaian melewati persentase ini.</p>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors">Batal</button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-medium bg-primary hover:bg-blue-600 text-white rounded-xl transition-colors shadow-sm">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
