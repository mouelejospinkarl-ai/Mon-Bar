import { Bell, CheckCheck, MessageSquare, ShoppingBag, CreditCard, AlertTriangle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { format } from 'date-fns';

export function NotificationsPage() {
  const { currentUser, notifications, markNotifRead, markAllNotifsRead, setCurrentPage } = useStore();
  const t = useT();

  const scoped = notifications
    .filter((n) => {
      if (!currentUser) return false;
      return currentUser.role === 'admin' ? true : n.userId === currentUser.id;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleOpenNotification = (id: string, type: 'message' | 'order' | 'subscription' | 'alert') => {
    markNotifRead(id);
    if (type === 'message') setCurrentPage('chat');
    if (type === 'order') setCurrentPage('orders');
    if (type === 'subscription') setCurrentPage('subscription');
  };

  const iconMap = {
    message: <MessageSquare size={16} className="text-blue-400" />,
    order: <ShoppingBag size={16} className="text-green-400" />,
    subscription: <CreditCard size={16} className="text-orange-400" />,
    alert: <AlertTriangle size={16} className="text-red-400" />,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Bell size={18} className="text-orange-400" />
          {t('notifications')} ({scoped.length})
        </h3>
        <button
          onClick={markAllNotifsRead}
          className="text-xs font-semibold text-orange-400 hover:text-orange-300 flex items-center gap-1"
        >
          <CheckCheck size={14} />
          {t('markAllRead')}
        </button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {scoped.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground text-sm">{t('noNotifications')}</div>
        ) : (
          <div className="divide-y divide-border">
            {scoped.map((notif) => (
              <button
                key={notif.id}
                onClick={() => handleOpenNotification(notif.id, notif.type)}
                className={`w-full text-left px-4 py-3 hover:bg-muted transition-colors ${notif.read ? '' : 'bg-orange-500/5'}`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                    {iconMap[notif.type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">{notif.title}</p>
                      {!notif.read && <span className="w-2 h-2 rounded-full bg-orange-500" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{notif.message}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">{format(new Date(notif.date), 'dd/MM/yyyy HH:mm')}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
