import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Trash2, Edit, Upload, Camera, Loader2 } from 'lucide-react';
import Papa from 'papaparse';
import Tesseract from 'tesseract.js';
import toast from 'react-hot-toast';
import Skeleton from '../components/ui/Skeleton';
import api from '../services/api';

interface Category { id: string; name: string; type: string; color: string; icon?: string; }
interface Wallet   { id: string; name: string; color: string; }
interface Transaction {
  id: string; type: 'income' | 'expense'; amount: number;
  description: string; date: string; category: Category; wallet?: Wallet;
}

const inputCls = 'w-full px-3 py-2.5 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition-colors text-sm';
const labelCls = 'block text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories,   setCategories]   = useState<Category[]>([]);
  const [wallets,      setWallets]       = useState<Wallet[]>([]);
  const [loading,      setLoading]       = useState(true);
  const [showModal,    setShowModal]     = useState(false);
  const [showImport,   setShowImport]    = useState(false);
  const [isScanning,   setIsScanning]   = useState(false);
  const [editId,       setEditId]        = useState<string | null>(null);
  const [searchTerm,   setSearchTerm]   = useState('');
  const [filterMonth,  setFilterMonth]  = useState('');

  const fileRef    = useRef<HTMLInputElement>(null);
  const receiptRef = useRef<HTMLInputElement>(null);

  const emptyForm = {
    type: 'expense', amount: '', categoryId: '', walletId: '',
    date: new Date().toISOString().split('T')[0], description: '',
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [txRes, catRes, walRes] = await Promise.all([
        api.get('/transactions'), api.get('/categories'), api.get('/wallets'),
      ]);
      setTransactions(txRes.data);
      setCategories(catRes.data);
      setWallets(walRes.data);
    } catch { toast.error('Gagal memuat data'); }
    finally { setLoading(false); }
  };

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };

  const openEdit = (tx: Transaction) => {
    setEditId(tx.id);
    setForm({
      type: tx.type, amount: tx.amount.toString(),
      categoryId: tx.category.id, walletId: tx.wallet?.id ?? '',
      date: tx.date.split('T')[0], description: tx.description,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editId) {
        await api.put(`/transactions/${editId}`, payload);
        toast.success('Transaksi diperbarui');
      } else {
        await api.post('/transactions', payload);
        toast.success('Transaksi ditambahkan');
      }
      setShowModal(false);
      fetchData();
    } catch { toast.error('Gagal menyimpan transaksi'); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Hapus transaksi ini?')) return;
    try { await api.delete(`/transactions/${id}`); toast.success('Dihapus'); fetchData(); }
    catch { toast.error('Gagal menghapus'); }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: async ({ data }) => {
        const rows = (data as any[]).map(row => {
          const cat = categories.find(c => c.name.toLowerCase() === (row.CategoryName ?? '').toLowerCase());
          const wal = wallets.find(w => w.name.toLowerCase() === (row.WalletName ?? '').toLowerCase());
          return {
            type: row.Type?.toLowerCase() === 'income' ? 'income' : 'expense',
            amount: Number(row.Amount) || 0,
            description: row.Description ?? '',
            date: row.Date ?? new Date().toISOString(),
            categoryId: cat?.id,
            walletId: wal?.id,
          };
        }).filter(r => r.categoryId && r.amount > 0);

        if (!rows.length) { toast.error('Tidak ada data valid'); return; }
        try {
          await api.post('/transactions/bulk', rows);
          toast.success(`${rows.length} transaksi diimport`);
          setShowImport(false);
          fetchData();
        } catch { toast.error('Gagal import'); }
      },
    });
  };

  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanning(true);
    try {
      const { data: { text } } = await Tesseract.recognize(file, 'eng+ind', { logger: () => {} });
      const nums = (text.match(/\b\d{1,3}(?:\.\d{3})*(?:,\d{2})?\b/g) ?? [])
        .map(s => Number(s.replace(/\./g, '').replace(',', '.')))
        .filter(n => n > 100);
      if (nums.length) {
        const max = Math.max(...nums);
        setForm(p => ({ ...p, amount: max.toString() }));
        toast.success(`Terdeteksi: Rp ${max.toLocaleString('id-ID')}`);
      } else toast.error('Nominal tidak terbaca');
    } catch { toast.error('Gagal memindai struk'); }
    finally { setIsScanning(false); if (receiptRef.current) receiptRef.current.value = ''; }
  };

  const filtered = transactions.filter(tx => {
    const q = searchTerm.toLowerCase();
    const matchQ = tx.description?.toLowerCase().includes(q) || tx.category.name.toLowerCase().includes(q);
    const matchM = filterMonth ? tx.date.startsWith(filterMonth) : true;
    return matchQ && matchM;
  });

  const filtCat = categories.filter(c => c.type === form.type);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Transaksi</h1>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowImport(true)}
            className="flex items-center gap-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-sm flex-1 sm:flex-none justify-center"
          >
            <Upload className="h-4 w-4 text-gray-400" /> Import CSV
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl hover:bg-blue-600 transition-colors text-sm flex-1 sm:flex-none justify-center shadow-sm"
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        </div>
      </div>

      {/* Table card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        {/* Filter bar */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text" placeholder="Cari transaksi…" value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm dark:text-white transition-colors"
            />
          </div>
          <input
            type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
            className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm text-gray-700 dark:text-gray-300 transition-colors w-full sm:w-auto"
          />
        </div>

        {loading ? (
          <div className="p-4 space-y-3">
            {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-400 min-w-[600px]">
              <thead className="bg-gray-50 dark:bg-gray-800/60 text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                <tr>
                  <th className="px-4 sm:px-6 py-3 font-medium">Tanggal</th>
                  <th className="px-4 sm:px-6 py-3 font-medium">Kategori</th>
                  <th className="hidden md:table-cell px-4 sm:px-6 py-3 font-medium">Dompet</th>
                  <th className="hidden sm:table-cell px-4 sm:px-6 py-3 font-medium">Deskripsi</th>
                  <th className="px-4 sm:px-6 py-3 font-medium text-right">Jumlah</th>
                  <th className="px-4 sm:px-6 py-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                {filtered.map(tx => (
                  <tr key={tx.id} className="hover:bg-blue-50/40 dark:hover:bg-gray-800/50 transition-colors group">
                    <td className="px-4 sm:px-6 py-3.5 whitespace-nowrap text-xs sm:text-sm">
                      {new Date(tx.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 sm:px-6 py-3.5">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${tx.category.color}20`, color: tx.category.color }}
                      >
                        {tx.category.icon && <span>{tx.category.icon}</span>}
                        {tx.category.name}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-4 sm:px-6 py-3.5 text-xs sm:text-sm">
                      {tx.wallet ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tx.wallet.color }} />
                          {tx.wallet.name}
                        </span>
                      ) : <span className="text-gray-400">—</span>}
                    </td>
                    <td className="hidden sm:table-cell px-4 sm:px-6 py-3.5 font-medium text-gray-900 dark:text-white truncate max-w-[180px] text-sm">
                      {tx.description || <span className="text-gray-400">—</span>}
                    </td>
                    <td className={`px-4 sm:px-6 py-3.5 text-right whitespace-nowrap font-bold text-sm ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '−'} Rp {Number(tx.amount).toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 sm:px-6 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button onClick={() => openEdit(tx)} className="p-1.5 text-gray-400 hover:text-blue-500 bg-gray-50 dark:bg-gray-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors">
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => handleDelete(tx.id)} className="p-1.5 text-gray-400 hover:text-red-500 bg-gray-50 dark:bg-gray-800 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-14 text-center text-gray-400 dark:text-gray-500">
                      <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Tidak ada transaksi ditemukan</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="sticky top-0 bg-white dark:bg-gray-900 px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{editId ? 'Edit' : 'Tambah'} Transaksi</h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {/* Type toggle */}
              <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
                {['expense', 'income'].map(t => (
                  <button key={t} type="button"
                    className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${form.type === t ? (t === 'expense' ? 'bg-white dark:bg-gray-700 text-red-500 shadow-sm' : 'bg-white dark:bg-gray-700 text-emerald-500 shadow-sm') : 'text-gray-500 dark:text-gray-400'}`}
                    onClick={() => setForm(p => ({ ...p, type: t, categoryId: '' }))}
                  >
                    {t === 'expense' ? 'Pengeluaran' : 'Pemasukan'}
                  </button>
                ))}
              </div>

              {/* Amount + Scan */}
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className={labelCls}>Jumlah (Rp)</label>
                  <input type="number" required value={form.amount} onChange={e => setForm(p => ({ ...p, amount: e.target.value }))} className={inputCls} placeholder="0" />
                </div>
                {form.type === 'expense' && (
                  <div className="flex flex-col justify-end">
                    <input type="file" accept="image/*" capture="environment" className="hidden" ref={receiptRef} onChange={handleScan} />
                    <button type="button" disabled={isScanning} onClick={() => receiptRef.current?.click()}
                      className="h-[42px] px-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 rounded-xl flex items-center gap-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 text-sm"
                    >
                      {isScanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                      <span className="hidden sm:inline">{isScanning ? 'Membaca…' : 'Scan'}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Category + Wallet */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Kategori</label>
                  <select required value={form.categoryId} onChange={e => setForm(p => ({ ...p, categoryId: e.target.value }))} className={inputCls}>
                    <option value="">Pilih Kategori</option>
                    {filtCat.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Dompet</label>
                  <select value={form.walletId} onChange={e => setForm(p => ({ ...p, walletId: e.target.value }))} className={inputCls}>
                    <option value="">Pilih Dompet</option>
                    {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelCls}>Tanggal</label>
                <input type="date" required value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} className={inputCls} />
              </div>

              <div>
                <label className={labelCls}>Deskripsi</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className={`${inputCls} resize-none`} rows={2} placeholder="Opsional…" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors">Batal</button>
                <button type="submit" className="flex-1 py-2.5 text-sm font-medium bg-primary hover:bg-blue-600 text-white rounded-xl transition-colors shadow-sm">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl shadow-xl border border-gray-100 dark:border-gray-800">
            <div className="px-5 pt-5 pb-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Import Transaksi (CSV)</h2>
              <button onClick={() => setShowImport(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">✕</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40 text-blue-800 dark:text-blue-300 p-4 rounded-xl text-xs sm:text-sm">
                <p className="font-semibold mb-1">Format Header CSV:</p>
                <code className="block text-xs bg-blue-100 dark:bg-blue-900/40 p-2 rounded-lg">Date, Type, Amount, Description, CategoryName, WalletName</code>
                <ul className="mt-2 space-y-1 opacity-80 text-xs">
                  <li><strong>Type</strong>: <code>income</code> atau <code>expense</code></li>
                  <li><strong>Date</strong>: format <code>YYYY-MM-DD</code></li>
                </ul>
              </div>
              <input type="file" accept=".csv" className="hidden" ref={fileRef} onChange={handleImport} />
              <button onClick={() => fileRef.current?.click()}
                className="w-full flex flex-col items-center justify-center gap-2 py-10 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary hover:bg-blue-50 dark:hover:bg-blue-950/20 transition-colors text-gray-500 dark:text-gray-400 hover:text-primary"
              >
                <Upload className="h-8 w-8" />
                <span className="font-medium text-sm">Pilih File CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
