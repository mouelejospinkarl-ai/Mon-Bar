import { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { AuthPage } from './components/pages/AuthPage';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Dashboard } from './components/pages/Dashboard';
import { SalesPage } from './components/pages/SalesPage';
import { InventoryPage } from './components/pages/InventoryPage';
import { OrdersPage } from './components/pages/OrdersPage';
import { EmployeesPage } from './components/pages/EmployeesPage';
import { ChatPage } from './components/pages/ChatPage';
import { SubscriptionPage } from './components/pages/SubscriptionPage';
import { NotificationsPage } from './components/pages/NotificationsPage';
import { SettingsPage } from './components/pages/SettingsPage';
import { StatsPage } from './components/pages/StatsPage';
import { AdminUsersPage } from './components/pages/AdminUsersPage';
import { TransactionsPage } from './components/pages/TransactionsPage';

function renderPage(page: string, role: 'bar' | 'depot' | 'admin' | undefined) {
  if (page === 'dashboard') return <Dashboard />;
  if (page === 'sales' && role === 'bar') return <SalesPage />;
  if (page === 'inventory') return <InventoryPage />;
  if (page === 'orders' || page === 'deliveries' || page === 'clients') return <OrdersPage />;
  if (page === 'employees' && role !== 'admin') return <EmployeesPage />;
  if (page === 'chat') return <ChatPage />;
  if (page === 'subscription') return <SubscriptionPage />;
  if (page === 'notifications') return <NotificationsPage />;
  if (page === 'stats') return <StatsPage />;
  if (page === 'settings') return <SettingsPage />;
  if (page === 'users' && role === 'admin') return <AdminUsersPage />;
  if (page === 'transactions' && role === 'admin') return <TransactionsPage />;
  return <Dashboard />;
}

export default function App() {
  const { isAuthenticated, currentUser, currentPage, darkMode, setLang, setCurrentPage, logout, addNotification } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const browserLang = navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
    setLang(browserLang);
  }, [setLang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;

    const subEnd = new Date(currentUser.subscriptionEnd).getTime();
    const now = Date.now();
    const daysLeft = Math.ceil((subEnd - now) / (1000 * 3600 * 24));

    if (daysLeft === 3) {
      addNotification({
        id: `notif-sub-soon-${Date.now()}`,
        userId: currentUser.id,
        type: 'subscription',
        title: 'Subscription Expiring Soon',
        message: 'Your subscription is about to expire in 3 days',
        date: new Date().toISOString(),
        read: false,
      });
    }

    if (subEnd <= now && !currentUser.isBlocked) {
      addNotification({
        id: `notif-sub-expired-${Date.now()}`,
        userId: currentUser.id,
        type: 'subscription',
        title: 'Subscription Expired',
        message: 'Your subscription has expired. Request activation to continue.',
        date: new Date().toISOString(),
        read: false,
      });
      setCurrentPage('subscription');
    }
  }, [currentUser, addNotification, setCurrentPage]);

  if (!isAuthenticated || !currentUser) return <AuthPage />;

  if (currentUser.isBlocked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-card border border-border rounded-2xl p-6 text-center">
          <h2 className="text-xl font-bold text-red-400">Compte bloque</h2>
          <p className="text-sm text-muted-foreground mt-2">Votre compte est bloque. Contactez l'administrateur.</p>
          <button className="mt-4 px-4 py-2 rounded-xl bg-muted text-foreground" onClick={logout}>Se deconnecter</button>
        </div>
      </div>
    );
  }

  const isExpired = currentUser.role !== 'admin' && new Date(currentUser.subscriptionEnd).getTime() < Date.now();
  const safePage = isExpired && currentPage !== 'subscription' && currentPage !== 'settings' ? 'subscription' : currentPage;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64 min-h-screen">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="p-4 lg:p-6">
          {renderPage(safePage, currentUser.role)}
        </main>
      </div>
    </div>
  );
}
