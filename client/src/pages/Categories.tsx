import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Tags } from 'lucide-react';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

interface Category { id: string; name: string; type: string; color: string; icon: string; isDefault: boolean; }

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [showModal,  setShowModal]  = useState(false);
  const [editId,     setEditId]     = useState<string | null>(null);
  const [activeTab,  setActiveTab]  = useState('expense');

  const emptyForm = { name: '', type: 'expense', color: '#3b82f6', icon: '📝' };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try { const res = await api.get('/categories'); setCategories(res.data); }
    catch { toast.error('Gagal memuat kategori'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditId(null); setForm({ ...emptyForm, type: activeTab }); setShowModal(true); };
  const openEdit = (c: Category) => { setEditId(c.id); setForm({ name: c.name, type: c.type, color: c.color ?? '#3b82f6', icon: c.icon ?? '📝' }); setShowModal(true); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/categories/${editId}`, form); toast.success('Kategori diperbarui'); }
      else { await api.post('/categories', form); toast.success('Kategori ditambahkan'); }
      setShowModal(false); fetchData();
    } catch { toast.error('Gagal menyimpan kategori'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus kategori ini?')) return;
    try { await api.delete(`/categories/${id}`); toast.success('Kategori dihapus'); fetchData(); }
    catch (err: any) { toast.error(err.response?.data?.message ?? 'Gagal menghapus'); }
  };

  const filtered = categories.filter(c => c.type === activeTab);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Kategori</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Kelola kategori transaksi Anda</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Tambah Kategori
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-white dark:bg-gray-900 p-1 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 w-full max-w-xs">
        <button
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'expense' ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          onClick={() => setActiveTab('expense')}
        >
          Pengeluaran
        </button>
        <button
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'income' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          onClick={() => setActiveTab('income')}
        >
          Pemasukan
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-primary mb-4"><Tags className="h-8 w-8" /></div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Belum ada kategori {activeTab === 'expense' ? 'pengeluaran' : 'pemasukan'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
          {filtered.map(cat => (
            <div key={cat.id} className="bg-white dark:bg-gray-900 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-800 relative group hover:shadow-md transition-all">
              <div className="flex justify-between items-start mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm flex-shrink-0" style={{ backgroundColor: `${cat.color}20` }}>
                  {cat.icon}
                </div>
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(cat)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"><Edit className="h-3.5 w-3.5" /></button>
                  <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate" title={cat.name}>{cat.name}</p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit' : 'Tambah'} Kategori</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                {[['expense', 'Pengeluaran', 'text-red-500'], ['income', 'Pemasukan', 'text-emerald-500']].map(([v, label, cls]) => (
                  <button key={v} type="button"
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${form.type === v ? `bg-white dark:bg-gray-700 ${cls} shadow-sm` : 'text-gray-500 dark:text-gray-400'}`}
                    onClick={() => setForm(p => ({ ...p, type: v }))}
                  >{label}</button>
                ))}
              </div>
              <div>
                <label className={labelCls}>Nama Kategori</label>
                <input type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="Makan, Transport, Gaji…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Ikon (Emoji)</label>
                  <input type="text" required value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} className={`${inputCls} text-center text-xl`} />
                </div>
                <div>
                  <label className={labelCls}>Warna</label>
                  <div className="flex gap-2 items-center">
                    <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="h-10 w-12 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 p-0.5" />
                    <input type="text" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className={`${inputCls} font-mono uppercase`} />
                  </div>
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
