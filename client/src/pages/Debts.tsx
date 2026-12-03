import React, { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Edit, CheckCircle, Clock } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';

interface Debt {
  id: string; personName: string; type: 'debt' | 'loan';
  amount: number; amountPaid: number; dueDate: string | null;
  status: 'pending' | 'paid'; description: string | null;
}

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Debts() {
  const [debts,     setDebts]     = useState<Debt[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId,    setEditId]    = useState<string | null>(null);

  const emptyForm = { personName: '', type: 'debt', amount: '', amountPaid: '0', dueDate: '', description: '', status: 'pending' };
  const [form, setForm] = useState(emptyForm);

  const fetchDebts = async () => {
    try { const res = await api.get('/debts'); setDebts(res.data); }
    catch { toast.error('Gagal memuat data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchDebts(); }, []);

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (d: Debt) => {
    setEditId(d.id);
    setForm({ personName: d.personName, type: d.type, amount: d.amount.toString(), amountPaid: d.amountPaid.toString(), dueDate: d.dueDate?.split('T')[0] ?? '', description: d.description ?? '', status: d.status });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...form, status: Number(form.amountPaid) >= Number(form.amount) ? 'paid' : 'pending' };
    try {
      if (editId) { await api.put(`/debts/${editId}`, payload); toast.success('Diperbarui'); }
      else { await api.post('/debts', payload); toast.success('Ditambahkan'); }
      setShowModal(false); fetchDebts();
    } catch { toast.error('Terjadi kesalahan'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus catatan ini?')) return;
    try { await api.delete(`/debts/${id}`); toast.success('Dihapus'); fetchDebts(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const markAsPaid = async (d: Debt) => {
    try {
      await api.put(`/debts/${d.id}`, { ...d, amountPaid: d.amount, status: 'paid' });
      toast.success('Ditandai lunas!'); fetchDebts();
    } catch { toast.error('Gagal memperbarui'); }
  };

  const totalDebt = debts.filter(d => d.type === 'debt' && d.status === 'pending').reduce((a, c) => a + (Number(c.amount) - Number(c.amountPaid)), 0);
  const totalLoan = debts.filter(d => d.type === 'loan' && d.status === 'pending').reduce((a, c) => a + (Number(c.amount) - Number(c.amountPaid)), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Hutang & Piutang</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Catat pinjaman dengan teman atau kerabat</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl hover:bg-blue-600 transition-colors text-sm shadow-sm">
          <Plus className="h-4 w-4" /> Catat Baru
        </button>
      </div>

      {/* Summary */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-red-50 dark:bg-red-950/20 p-5 rounded-2xl border border-red-100 dark:border-red-900/30">
            <h3 className="text-sm font-medium text-red-700 dark:text-red-400 mb-1">Total Hutang Saya</h3>
            <p className="text-2xl font-bold text-red-600 dark:text-red-500">Rp {totalDebt.toLocaleString('id-ID')}</p>
          </div>
          <div className="bg-emerald-50 dark:bg-emerald-950/20 p-5 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
            <h3 className="text-sm font-medium text-emerald-700 dark:text-emerald-400 mb-1">Total Piutang Saya</h3>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-500">Rp {totalLoan.toLocaleString('id-ID')}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map(i => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : debts.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 p-10 text-center rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-primary mb-4"><Users className="h-8 w-8" /></div>
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-2">Belum ada catatan</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-5">Catat pinjaman uang dengan orang lain agar tidak lupa.</p>
          <button onClick={openAdd} className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-blue-600 text-sm font-medium">Buat Catatan Pertama</button>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <ul className="divide-y divide-gray-50 dark:divide-gray-800">
            {debts.map(d => (
              <li key={d.id} className="p-4 sm:p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${d.type === 'debt' ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500'}`}>
                      <Users className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <h3 className="font-bold text-gray-900 dark:text-white text-sm">{d.personName}</h3>
                        {d.status === 'paid' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"><CheckCircle className="h-3 w-3" /> Lunas</span>
                        ) : (
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${d.type === 'debt' ? 'bg-red-50 dark:bg-red-950/40 text-red-500' : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500'}`}>
                            <Clock className="h-3 w-3" /> Belum Lunas
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {d.type === 'debt' ? 'Saya berhutang' : 'Meminjam ke saya'}
                        {d.dueDate && ` • Jatuh tempo: ${new Date(d.dueDate).toLocaleDateString('id-ID')}`}
                      </p>
                      {d.description && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate">{d.description}</p>}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 pl-11 sm:pl-0">
                    <div className="text-left sm:text-right">
                      <p className={`text-base font-bold ${d.status === 'paid' ? 'text-gray-400 line-through' : (d.type === 'debt' ? 'text-red-500' : 'text-emerald-500')}`}>
                        Rp {Number(d.amount).toLocaleString('id-ID')}
                      </p>
                      {d.status === 'pending' && Number(d.amountPaid) > 0 && (
                        <p className="text-xs text-gray-400 dark:text-gray-500">Dibayar: Rp {Number(d.amountPaid).toLocaleString('id-ID')}</p>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      {d.status === 'pending' && (
                        <button onClick={() => markAsPaid(d)} className="px-2.5 py-1.5 text-xs font-semibold bg-primary/10 dark:bg-primary/20 text-primary hover:bg-primary hover:text-white rounded-lg transition-colors">Lunas</button>
                      )}
                      <button onClick={() => openEdit(d)} className="p-1.5 text-gray-400 hover:text-blue-500 bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors"><Edit className="h-3.5 w-3.5" /></button>
                      <button onClick={() => handleDelete(d.id)} className="p-1.5 text-gray-400 hover:text-red-500 bg-gray-50 dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Update' : 'Catat'} Hutang/Piutang</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                {[['debt', 'Saya Berhutang', 'text-red-500'], ['loan', 'Orang Ngutang', 'text-emerald-500']].map(([v, label, cls]) => (
                  <button key={v} type="button"
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${form.type === v ? `bg-white dark:bg-gray-700 ${cls} shadow-sm` : 'text-gray-500 dark:text-gray-400'}`}
                    onClick={() => setForm(p => ({ ...p, type: v }))}
                  >{label}</button>
                ))}
              </div>
              <div>
                <label className={labelCls}>Nama Orang</label>
                <input type="text" required value={form.personName} onChange={e => setForm(p => ({ ...p, personName: e.target.value }))} className={inputCls} placeholder="Budi, Andi…" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Total (Rp)</label>
                  <input type="number" required value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Dibayar (Rp)</label>
                  <input type="number" required value={form.amountPaid} onChange={e => setForm(p => ({ ...p, amountPaid: e.target.value }))} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Jatuh Tempo <span className="text-gray-400 font-normal">(opsional)</span></label>
                <input type="date" value={form.dueDate} onChange={e => setForm(p => ({ ...p, dueDate: e.target.value }))} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Keterangan <span className="text-gray-400 font-normal">(opsional)</span></label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={`${inputCls} resize-none`} rows={2} placeholder="Uang makan, tiket…" />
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
