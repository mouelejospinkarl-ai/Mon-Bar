import { useStore } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import {
  LayoutDashboard, ShoppingCart, Package, ClipboardList,
  Users, MessageSquare, BarChart3, Settings, CreditCard,
  Truck, UserCog, LogOut, Beer, X, ReceiptText, Bell
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const { currentUser, currentPage, setCurrentPage, logout, notifications } = useStore();
  const t = useT();

  const unreadCount = notifications.filter((n) => {
    if (!currentUser) return false;
    const visible = currentUser.role === 'admin' ? true : n.userId === currentUser.id;
    return visible && !n.read;
  }).length;

  const barItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'sales', label: t('sales'), icon: ShoppingCart },
    { id: 'inventory', label: t('inventory'), icon: Package },
    { id: 'orders', label: t('orders'), icon: ClipboardList },
    { id: 'employees', label: t('employees'), icon: Users },
    { id: 'chat', label: t('chat'), icon: MessageSquare },
    { id: 'notifications', label: t('notifications'), icon: ReceiptText },
    { id: 'stats', label: t('stats'), icon: BarChart3 },
    { id: 'subscription', label: t('subscription'), icon: CreditCard },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  const depotItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'inventory', label: t('inventory'), icon: Package },
    { id: 'orders', label: t('orders'), icon: ClipboardList },
    { id: 'deliveries', label: t('deliveries'), icon: Truck },
    { id: 'clients', label: t('clients'), icon: Users },
    { id: 'chat', label: t('chat'), icon: MessageSquare },
    { id: 'notifications', label: t('notifications'), icon: ReceiptText },
    { id: 'stats', label: t('stats'), icon: BarChart3 },
    { id: 'subscription', label: t('subscription'), icon: CreditCard },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  const adminItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'users', label: t('users'), icon: UserCog },
    { id: 'transactions', label: t('transactions'), icon: ReceiptText },
    { id: 'chat', label: t('chat'), icon: MessageSquare },
    { id: 'notifications', label: t('notifications'), icon: Bell },
    { id: 'stats', label: t('stats'), icon: BarChart3 },
    { id: 'settings', label: t('settings'), icon: Settings },
  ];

  const items = currentUser?.role === 'admin' ? adminItems : currentUser?.role === 'depot' ? depotItems : barItems;

  const handleNav = (id: string) => {
    setCurrentPage(id);
    onClose();
  };

  return (
    <>
      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 h-full w-64 bg-card border-r border-border z-50 flex flex-col transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        {/* Header */}
        <div className="p-5 flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Beer size={18} className="text-white" />
            </div>
            <div>
              <h1 className="font-black text-foreground text-sm">BarDepot Pro</h1>
              <p className="text-xs text-muted-foreground capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden p-1.5 rounded-lg hover:bg-muted text-muted-foreground">
            <X size={16} />
          </button>
        </div>

        {/* User info */}
        <div className="px-4 py-3 mx-3 my-2 bg-muted rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-500/20 border border-orange-500/30 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm shrink-0">
              {currentUser?.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{currentUser?.name}</p>
              <p className="text-xs text-muted-foreground truncate">{currentUser?.businessName}</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {items.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            const isChat = item.id === 'chat';
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                  isActive
                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                <Icon size={18} />
                {item.label}
                {isChat && unreadCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-border">
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200"
          >
            <LogOut size={18} />
            {t('logout')}
          </button>
        </div>
      </aside>
    </>
  );
}
