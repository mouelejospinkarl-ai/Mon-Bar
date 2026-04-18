import { Menu, Bell, Sun, Moon, Globe } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useT } from '../../hooks/useT';

interface TopbarProps {
  onMenuClick: () => void;
}

export function Topbar({ onMenuClick }: TopbarProps) {
  const { currentUser, darkMode, setDarkMode, lang, setLang, notifications, currentPage, setCurrentPage } = useStore();
  const t = useT();
  const scopedNotifications = notifications.filter((n) => {
    if (!currentUser) return false;
    return currentUser.role === 'admin' ? true : n.userId === currentUser.id;
  });
  const unread = scopedNotifications.filter(n => !n.read).length;

  const pageTitle: Record<string, string> = {
    dashboard: t('dashboard'),
    sales: t('sales'),
    inventory: t('inventory'),
    orders: t('orders'),
    employees: t('employees'),
    chat: t('chat'),
    stats: t('stats'),
    settings: t('settings'),
    subscription: t('subscription'),
    clients: t('clients'),
    deliveries: t('deliveries'),
    users: t('users'),
    transactions: t('transactions'),
    notifications: t('notifications'),
  };

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
        >
          <Menu size={20} />
        </button>
        <div>
          <h2 className="font-bold text-foreground text-base">{pageTitle[currentPage] || currentPage}</h2>
          <p className="text-xs text-muted-foreground hidden sm:block">{currentUser?.businessName}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
          className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title={t('language')}
        >
          <Globe size={18} />
        </button>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
          title={t('darkMode')}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setCurrentPage('notifications')}
            className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors relative"
          >
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
        </div>

        {/* Avatar */}
        <div className="w-8 h-8 bg-orange-500/20 border border-orange-500/30 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm ml-1">
          {currentUser?.name.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
