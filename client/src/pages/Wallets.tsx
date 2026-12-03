import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Wallet as WalletIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

interface Wallet { id: string; name: string; initialBalance: number; currentBalance: number; icon: string; color: string; }

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Wallets() {
  const [wallets,    setWallets]    = useState<Wallet[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [form, setForm] = useState({ name: '', initialBalance: '', color: '#3b82f6', icon: '💳' });

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/wallets'); setWallets(res.data); }
    catch { toast.error('Gagal memuat dompet'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/wallets', { ...form, initialBalance: Number(form.initialBalance) });
      setShowModal(false);
      setForm({ name: '', initialBalance: '', color: '#3b82f6', icon: '💳' });
      toast.success('Dompet ditambahkan');
      fetchData();
    } catch { toast.error('Gagal menambah dompet'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Menghapus dompet akan membuat transaksi terkait kehilangan data dompet. Lanjutkan?')) return;
    try { await api.delete(`/wallets/${id}`); toast.success('Dompet dihapus'); fetchData(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const totalBalance = wallets.reduce((acc, w) => acc + w.currentBalance, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Dompet & Rekening</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kelola sumber dana Anda</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Tambah Akun
        </button>
      </div>

      {/* Total balance banner */}
      {!loading && wallets.length > 0 && (
        <div className="bg-gradient-to-r from-primary to-blue-600 p-5 rounded-2xl text-white shadow-lg">
          <p className="text-sm text-blue-100 font-medium">Total Semua Saldo</p>
          <p className="text-2xl sm:text-3xl font-bold mt-1">Rp {totalBalance.toLocaleString('id-ID')}</p>
          <p className="text-xs text-blue-200 mt-1">{wallets.length} akun terdaftar</p>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-36 rounded-2xl" />)}
        </div>
      ) : wallets.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 sm:p-14 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-primary mb-4">
            <WalletIcon className="h-8 w-8" />
          </div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Belum ada dompet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5 max-w-sm mx-auto">Tambahkan dompet digital (GoPay, OVO) atau rekening bank (BCA, Mandiri) untuk memisahkan saldo.</p>
          <button onClick={() => setShowModal(true)} className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-blue-600 text-sm font-medium">Tambah Dompet Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {wallets.map(w => (
            <div key={w.id} className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col relative overflow-hidden group hover:shadow-md transition-all">
              <div className="absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none rounded-bl-full" style={{ backgroundColor: w.color }} />
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-sm flex-shrink-0" style={{ backgroundColor: `${w.color}18`, border: `1.5px solid ${w.color}30` }}>
                    {w.icon}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{w.name}</h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500">Saldo Awal: Rp {w.initialBalance.toLocaleString('id-ID')}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(w.id)} className="p-1.5 text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-auto">
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mb-0.5">Saldo Saat Ini</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">Rp {w.currentBalance.toLocaleString('id-ID')}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Tambah Dompet / Rekening</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className={labelCls}>Nama Akun</label>
                <input type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="BCA, GoPay, Kas Tunai…" />
              </div>
              <div>
                <label className={labelCls}>Saldo Awal (Rp)</label>
                <input type="number" required value={form.initialBalance} onChange={e => setForm(p => ({ ...p, initialBalance: e.target.value }))} className={inputCls} placeholder="0" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Warna</label>
                  <div className="flex gap-2 items-center">
                    <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="h-10 w-12 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-0.5" />
                    <input type="text" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className={`${inputCls} font-mono uppercase`} />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Ikon (Emoji)</label>
                  <input type="text" required maxLength={2} value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} className={`${inputCls} text-center text-xl`} />
                </div>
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
