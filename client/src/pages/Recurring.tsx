import React, { useState, useEffect } from 'react';
import { Plus, Repeat, Trash2, Calendar, Power } from 'lucide-react';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

interface Category { id: string; name: string; type: string; color: string; icon?: string; }
interface Wallet   { id: string; name: string; color: string; }
interface RecurringTx {
  id: string; type: 'income' | 'expense'; amount: number; description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string; endDate?: string; nextRunDate: string;
  isActive: boolean; category: Category; wallet?: Wallet;
}

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';
const FREQ: Record<string, string> = { daily: 'Harian', weekly: 'Mingguan', monthly: 'Bulanan', yearly: 'Tahunan' };

export default function Recurring() {
  const [transactions, setTransactions] = useState<RecurringTx[]>([]);
  const [categories,   setCategories]   = useState<Category[]>([]);
  const [wallets,      setWallets]       = useState<Wallet[]>([]);
  const [loading,      setLoading]       = useState(true);
  const [showModal,    setShowModal]     = useState(false);

  const emptyForm = { type: 'expense', amount: '', categoryId: '', walletId: '', description: '', frequency: 'monthly', startDate: new Date().toISOString().split('T')[0], endDate: '' };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [rRes, cRes, wRes] = await Promise.all([api.get('/recurring'), api.get('/categories'), api.get('/wallets')]);
      setTransactions(rRes.data); setCategories(cRes.data); setWallets(wRes.data);
    } catch { toast.error('Gagal memuat data'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/recurring', { ...form, amount: Number(form.amount) });
      setShowModal(false); setForm(emptyForm);
      toast.success('Jadwal dibuat'); fetchData();
    } catch { toast.error('Gagal membuat jadwal'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus jadwal ini?')) return;
    try { await api.delete(`/recurring/${id}`); toast.success('Jadwal dihapus'); fetchData(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const toggleActive = async (id: string, cur: boolean) => {
    try { await api.put(`/recurring/${id}`, { isActive: !cur }); toast.success(cur ? 'Dinonaktifkan' : 'Diaktifkan'); fetchData(); }
    catch { toast.error('Gagal mengubah status'); }
  };

  const filtCat = categories.filter(c => c.type === form.type);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Transaksi Berulang</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Jadwalkan tagihan atau pemasukan rutin</p>
        </div>
        <button onClick={() => { setForm(emptyForm); setShowModal(true); }} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Buat Jadwal
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 mb-4">
            <Repeat className="h-8 w-8" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Belum ada transaksi berulang</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Jadwalkan tagihan Netflix, listrik, atau pemasukan bulanan otomatis.</p>
          <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-blue-600 text-sm font-medium">Buat Jadwal Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {transactions.map(tx => (
            <div key={tx.id} className={`bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col ${!tx.isActive ? 'opacity-55' : ''}`}>
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${tx.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500' : 'bg-red-50 dark:bg-red-950/40 text-red-500'}`}>
                    <Repeat className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm line-clamp-1">{tx.description || tx.category.name}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{FREQ[tx.frequency]}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggleActive(tx.id, tx.isActive)} className={`p-1.5 rounded-lg transition-colors ${tx.isActive ? 'text-primary hover:bg-blue-50 dark:hover:bg-blue-950/40' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`} title={tx.isActive ? 'Nonaktifkan' : 'Aktifkan'}>
                    <Power className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(tx.id)} className="p-1.5 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className={`text-xl font-bold mb-3 ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                {tx.type === 'income' ? '+' : '−'} Rp {Number(tx.amount).toLocaleString('id-ID')}
              </p>
              <div className="flex items-center gap-2 flex-wrap mb-auto">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium" style={{ backgroundColor: `${tx.category.color}20`, color: tx.category.color }}>
                  {tx.category.icon}{tx.category.name}
                </span>
                {tx.wallet && <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400"><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tx.wallet.color }} />{tx.wallet.name}</span>}
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <Calendar className="h-3.5 w-3.5" />
                <span>Berikutnya: <strong className="text-gray-900 dark:text-white">{new Date(tx.nextRunDate).toLocaleDateString('id-ID')}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Buat Jadwal Transaksi</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                {['expense', 'income'].map(t => (
                  <button key={t} type="button"
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${form.type === t ? 'bg-white dark:bg-gray-700 shadow-sm' : 'text-gray-500 dark:text-gray-400'} ${form.type === t && t === 'expense' ? 'text-red-500' : ''} ${form.type === t && t === 'income' ? 'text-emerald-500' : ''}`}
                    onClick={() => setForm(p => ({ ...p, type: t, categoryId: '' }))}
                  >
                    {t === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                  </button>
                ))}
              </div>
              <div>
                <label className={labelCls}>Jumlah (Rp)</label>
                <input type="number" required value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className={inputCls} placeholder="0" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Kategori</label>
                  <select required value={form.categoryId} onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))} className={inputCls}>
                    <option value="">Pilih</option>
                    {filtCat.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Dompet</label>
                  <select value={form.walletId} onChange={e => setForm(p => ({ ...p, walletId: e.target.value }))} className={inputCls}>
                    <option value="">Pilih</option>
                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelCls}>Frekuensi</label>
                <select value={form.frequency} onChange={e => setForm(p => ({ ...p, frequency: e.target.value }))} className={inputCls}>
                  {Object.entries(FREQ).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Mulai</label>
                  <input type="date" required value={form.startDate} onChange={e => setForm(p => ({ ...p, startDate: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Selesai <span className="text-gray-400 font-normal">(opsional)</span></label>
                  <input type="date" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Deskripsi</label>
                <input type="text" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={inputCls} placeholder="Misal: Tagihan Netflix" />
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
