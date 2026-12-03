import React, { useState, useEffect } from 'react';
import { Target, Plus, Trash2, Edit, TrendingUp } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';

interface Goal { id: string; name: string; targetAmount: number; savedAmount: number; targetDate: string | null; icon: string | null; color: string | null; }

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Goals() {
  const [goals,     setGoals]     = useState<Goal[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);

  const emptyForm = { name: '', targetAmount: '', savedAmount: '0', targetDate: '', icon: '🎯', color: '#8b5cf6' };
  const [form, setForm] = useState(emptyForm);

  const fetchGoals = async () => {
    try { const res = await api.get('/goals'); setGoals(res.data); }
    catch { toast.error('Gagal memuat impian'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchGoals(); }, []);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (g: Goal) => {
    setEditId(g.id);
    setForm({ name: g.name, targetAmount: g.targetAmount.toString(), savedAmount: g.savedAmount.toString(), targetDate: g.targetDate?.split('T')[0] ?? '', icon: g.icon ?? '🎯', color: g.color ?? '#8b5cf6' });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) { await api.put(`/goals/${editId}`, form); toast.success('Impian diperbarui'); }
      else { await api.post('/goals', form); toast.success('Impian ditambahkan'); }
      setShowModal(false); fetchGoals();
    } catch { toast.error('Terjadi kesalahan'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus impian ini?')) return;
    try { await api.delete(`/goals/${id}`); toast.success('Dihapus'); fetchGoals(); }
    catch { toast.error('Gagal menghapus'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Target Impian</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Wujudkan mimpimu satu langkah demi satu</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Tambah Impian
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-44 rounded-2xl" />)}
        </div>
      ) : goals.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 mb-4 text-3xl">🎯</div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Belum ada target impian</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Mulai menabung untuk impianmu — laptop baru, liburan, rumah, atau apapun!</p>
          <button onClick={openAdd} className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-blue-600 text-sm font-medium">Tambah Impian Pertama</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {goals.map(goal => {
            const pct = Math.min(100, Math.round((Number(goal.savedAmount) / Number(goal.targetAmount)) * 100));
            return (
              <div key={goal.id} className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 group relative overflow-hidden hover:shadow-md transition-all">
                <div className="absolute top-0 right-0 w-28 h-28 opacity-0 group-hover:opacity-5 transition-opacity pointer-events-none" style={{ backgroundColor: goal.color ?? '#8b5cf6', filter: 'blur(30px)' }} />
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shadow-sm flex-shrink-0" style={{ backgroundColor: `${goal.color ?? '#8b5cf6'}20` }}>
                      {goal.icon}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white line-clamp-1 text-sm">{goal.name}</h3>
                      {goal.targetDate && <p className="text-xs text-gray-500 dark:text-gray-400">Target: {new Date(goal.targetDate).toLocaleDateString('id-ID')}</p>}
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(goal)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"><Edit className="h-3.5 w-3.5" /></button>
                    <button onClick={() => handleDelete(goal.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-gray-900 dark:text-white">Rp {Number(goal.savedAmount).toLocaleString('id-ID')}</span>
                    <span className="text-gray-500 dark:text-gray-400">/ Rp {Number(goal.targetAmount).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="h-2.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: goal.color ?? '#8b5cf6' }} />
                  </div>
                  <div className="flex justify-between items-center pt-1">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-lg" style={{ backgroundColor: `${goal.color ?? '#8b5cf6'}15`, color: goal.color ?? '#8b5cf6' }}>{pct}% terkumpul</span>
                    <button onClick={() => openEdit(goal)} className="text-xs text-primary hover:text-blue-600 font-medium flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Tambah Dana
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Update' : 'Tambah'} Impian</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div>
                <label className={labelCls}>Nama Impian</label>
                <input type="text" required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={inputCls} placeholder="Macbook Pro, Liburan Eropa…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Target Dana (Rp)</label>
                  <input type="number" required value={form.targetAmount} onChange={e => setForm(p => ({ ...p, targetAmount: e.target.value }))} className={inputCls} placeholder="25000000" />
                </div>
                <div>
                  <label className={labelCls}>Terkumpul (Rp)</label>
                  <input type="number" required value={form.savedAmount} onChange={e => setForm(p => ({ ...p, savedAmount: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Tenggat Waktu <span className="text-gray-400 font-normal">(opsional)</span></label>
                <input type="date" value={form.targetDate} onChange={e => setForm(p => ({ ...p, targetDate: e.target.value }))} className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Ikon (Emoji)</label>
                  <input type="text" required value={form.icon} onChange={e => setForm(p => ({ ...p, icon: e.target.value }))} className={`${inputCls} text-center text-xl`} />
                </div>
                <div>
                  <label className={labelCls}>Warna</label>
                  <div className="flex gap-2 items-center">
                    <input type="color" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} className="h-10 w-12 rounded-lg cursor-pointer border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-0.5" />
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
