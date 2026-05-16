import { ReactNode, useState } from 'react';
import { User } from '../types';
import {
  LayoutDashboard,
  BookOpen,
  CheckSquare,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  FileText,
  UserCheck,
} from 'lucide-react';

type Page = 'dashboard' | 'courses' | 'tasks' | 'excuses' | 'approval' | 'users' | 'settings' | 'notifications';

interface LayoutProps {
  user: User;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  children: ReactNode;
}

export const Layout = ({ user, currentPage, onNavigate, onLogout, children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems: { id: Page; label: string; icon: any; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'courses', label: 'الكورسات', icon: BookOpen },
    { id: 'tasks', label: 'المهام', icon: CheckSquare },
    { id: 'excuses', label: 'الأعذار', icon: FileText },
    { id: 'approval', label: 'الموافقات', icon: UserCheck, adminOnly: true },
    { id: 'users', label: 'المستخدمين', icon: Users, adminOnly: true },
    { id: 'notifications', label: 'الإشعارات', icon: Bell, adminOnly: true },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  const visibleItems = navItems.filter(item => !item.adminOnly || user.role === 'admin');

  return (
    <div dir="rtl" className="min-h-screen bg-[#0a1128] text-slate-100 flex font-['Cairo']">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 right-0 h-screen w-72 bg-[#0f1735] border-l border-white/5 z-40 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-white/5">
            <img 
              src="/logo.png" 
              alt="It Qan Logo"
              className="w-full h-auto object-contain"
              style={{ maxHeight: '80px' }}
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>

          {/* User info */}
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
              <img
                src={user.avatar || '/images/default-avatar.png'}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-white/10"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/default-avatar.png';
                }}
              />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate text-white">{user.name}</p>
                <p className="text-xs text-slate-400 truncate">
                  {user.role === 'admin' ? 'مدير النظام' : 'طالب'}
                </p>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {visibleItems.map(item => {
              const Icon = item.icon;
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    active
                      ? 'bg-white text-[#0a1128] font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-white/5">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
            >
              <LogOut className="w-5 h-5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-20 bg-[#0f1735]/95 backdrop-blur border-b border-white/5 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="Logo" className="h-8 w-auto" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/10 text-white"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
