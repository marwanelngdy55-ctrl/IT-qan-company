import { useState, useEffect } from 'react';
import { User } from './types';
import { getCurrentUser, logout } from './services/db';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { Layout } from './components/Layout';
import { AdminDashboard } from './components/AdminDashboard';
import { UserDashboard } from './components/UserDashboard';
import { Settings } from './components/Settings';
import { UsersPage } from './components/UsersPage';
import { TasksPage } from './components/TasksPage';
import { CoursesPage } from './components/CoursesPage';
import { NotificationsPage } from './components/NotificationsPage';
import { ExcusesPage } from './components/ExcusesPage';
import { ApprovalPage } from './components/ApprovalPage';

type Page = 'dashboard' | 'courses' | 'tasks' | 'excuses' | 'approval' | 'users' | 'settings' | 'notifications';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [page, setPage] = useState<Page>('dashboard');
  const [loaded, setLoaded] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    // Fast load - no Firebase delay
    const u = getCurrentUser();
    setUser(u);
    setLoaded(true);
    
    const handler = () => {
      const updated = getCurrentUser();
      setUser(updated);
    };
    window.addEventListener('db-updated', handler);
    return () => window.removeEventListener('db-updated', handler);
  }, []);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#0a1128] flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    if (showRegister) {
      return <Register onBack={() => setShowRegister(false)} />;
    }
    return <Login onLogin={() => setUser(getCurrentUser())} onRegister={() => setShowRegister(true)} />;
  }

  const renderPage = () => {
    switch (page) {
      case 'dashboard':
        return user.role === 'admin' ? <AdminDashboard /> : <UserDashboard user={user} />;
      case 'courses':
        return <CoursesPage user={user} />;
      case 'tasks':
        return <TasksPage user={user} />;
      case 'excuses':
        return <ExcusesPage user={user} />;
      case 'approval':
        return user.role === 'admin' ? <ApprovalPage /> : <ExcusesPage user={user} />;
      case 'users':
        return user.role === 'admin' ? <UsersPage /> : <UserDashboard user={user} />;
      case 'notifications':
        return user.role === 'admin' ? <NotificationsPage /> : <UserDashboard user={user} />;
      case 'settings':
        return <Settings user={user} onUpdate={() => setUser(getCurrentUser())} />;
      default:
        return null;
    }
  };

  return (
    <Layout
      user={user}
      currentPage={page}
      onNavigate={setPage}
      onLogout={() => {
        logout();
        setUser(null);
        setPage('dashboard');
      }}
    >
      {renderPage()}
    </Layout>
  );
}
