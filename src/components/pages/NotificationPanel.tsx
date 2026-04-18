import { Bell, Check, MessageSquare, ShoppingBag, CreditCard, AlertTriangle } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { format } from 'date-fns';

export function NotificationPanel() {
  const { notifications, markNotifRead, markAllNotifsRead, setNotifOpen, setCurrentPage } = useStore();
  const t = useT();

  const iconMap = {
    message: <MessageSquare size={14} className="text-blue-400" />,
    order: <ShoppingBag size={14} className="text-green-400" />,
    subscription: <CreditCard size={14} className="text-orange-400" />,
    alert: <AlertTriangle size={14} className="text-red-400" />,
  };

  const handleClick = (notif: typeof notifications[0]) => {
    markNotifRead(notif.id);
    if (notif.type === 'message') { setCurrentPage('chat'); }
    else if (notif.type === 'order') { setCurrentPage('orders'); }
    else if (notif.type === 'subscription') { setCurrentPage('subscription'); }
    setNotifOpen(false);
  };

  return (
    <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Bell size={16} className="text-orange-400" />
          <span className="font-semibold text-foreground text-sm">{t('notifications')}</span>
        </div>
        <button
          onClick={markAllNotifsRead}
          className="text-xs text-orange-400 hover:text-orange-300 flex items-center gap-1"
        >
          <Check size={12} />
          {t('markAllRead')}
        </button>
      </div>

      <div className="max-h-96 overflow-y-auto divide-y divide-border">
        {notifications.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground text-sm">
            <Bell size={24} className="mx-auto mb-2 opacity-30" />
            {t('noNotifications')}
          </div>
        ) : (
          notifications.map(notif => (
            <button
              key={notif.id}
              onClick={() => handleClick(notif)}
              className={`w-full text-left px-4 py-3 hover:bg-muted transition-colors flex gap-3 ${!notif.read ? 'bg-orange-500/5' : ''}`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${!notif.read ? 'bg-orange-500/20' : 'bg-muted'}`}>
                {iconMap[notif.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-foreground truncate">{notif.title}</p>
                  {!notif.read && <span className="w-2 h-2 bg-orange-500 rounded-full shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.message}</p>
                <p className="text-xs text-muted-foreground/60 mt-1">
                  {format(new Date(notif.date), 'dd/MM à HH:mm')}
                </p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
