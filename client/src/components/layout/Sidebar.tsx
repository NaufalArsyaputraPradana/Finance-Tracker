import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Tags,
  PieChart,
  FileText,
  CreditCard,
  Settings,
  RefreshCw,
  LogOut,
  Target,
  Users,
  Bot,
  Download,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import ThemeToggle from '../ui/ThemeToggle';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard',       path: '/dashboard' },
  { icon: CreditCard,      label: 'Rekening',         path: '/wallets' },
  { icon: Receipt,         label: 'Transaksi',         path: '/transactions' },
  { icon: RefreshCw,       label: 'Jadwal Rutin',      path: '/recurring' },
  { icon: Target,          label: 'Target Impian',     path: '/goals' },
  { icon: Users,           label: 'Hutang / Piutang',  path: '/debts' },
  { icon: Tags,            label: 'Kategori',          path: '/categories' },
  { icon: PieChart,        label: 'Anggaran',          path: '/budget' },
  { icon: FileText,        label: 'Laporan',           path: '/reports' },
  { icon: Bot,             label: 'Tanya AI',          path: '/assistant' },
  { icon: Settings,        label: 'Pengaturan',        path: '/settings' },
];

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, logout } = useAuthStore();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setDeferredPrompt(null);
  };

  return (
    <div className="w-64 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-r border-gray-100 dark:border-gray-800 flex flex-col h-screen sticky top-0 shadow-lg dark:shadow-black/40 z-10 transition-colors duration-300">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center justify-between flex-shrink-0">
        <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-blue-400 bg-clip-text text-transparent">
          FinTrack<span className="text-primary">.</span>
        </h1>
        {/* Close button – visible on mobile only */}
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Tutup menu"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group text-sm ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-primary font-semibold shadow-sm border border-blue-100 dark:border-blue-900'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/70 hover:text-gray-900 dark:hover:text-white'
              }`
            }
          >
            <item.icon className="h-[18px] w-[18px] flex-shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom area */}
      <div className="px-3 pb-4 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-2 flex-shrink-0">
        {/* PWA Install button */}
        {deferredPrompt && (
          <button
            onClick={handleInstall}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-gradient-to-r from-blue-500 to-primary text-white rounded-xl shadow-md hover:shadow-lg transition-all text-sm font-medium"
          >
            <Download className="h-4 w-4" />
            <span>Install App</span>
          </button>
        )}

        {/* Theme toggle */}
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Tema Tampilan</span>
          <ThemeToggle />
        </div>

        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-blue-400 flex items-center justify-center text-white font-bold text-sm shadow-sm flex-shrink-0">
            {user?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate leading-tight">{user?.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate leading-tight">{user?.email}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-sm text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 dark:hover:text-red-400 transition-colors group"
        >
          <LogOut className="h-4 w-4 group-hover:scale-110 transition-transform flex-shrink-0" />
          <span className="font-medium">Keluar</span>
        </button>
      </div>
    </div>
  );
}
