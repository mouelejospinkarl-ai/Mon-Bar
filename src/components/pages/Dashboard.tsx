import { TrendingUp, ShoppingCart, Package, Clock, AlertTriangle, Users, Beer, Truck } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { format } from 'date-fns';

function StatCard({ icon: Icon, label, value, sub, color }: {
  icon: any; label: string; value: string | number; sub?: string; color: string;
}) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 flex gap-4 items-start">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-xl font-black text-foreground mt-0.5">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { currentUser, sales, orders, drinks, employees, setCurrentPage } = useStore();
  const t = useT();
  const today = format(new Date(), 'yyyy-MM-dd');

  const todaySales = sales.filter(s => s.barId === currentUser?.id && s.date.startsWith(today));
  const todayRevenue = todaySales.reduce((sum, s) => sum + (s.status === 'paid' ? s.total : 0), 0);
  const pendingCount = sales.filter(s => s.barId === currentUser?.id && s.status === 'pending').length;
  const pendingOrders = orders.filter(o =>
    (o.barId === currentUser?.id || o.depotId === currentUser?.id) && o.status === 'pending'
  ).length;
  const lowStock = drinks.filter(d => d.stock < 10).length;
  const totalProfit = sales
    .filter(s => s.barId === currentUser?.id && s.status === 'paid')
    .reduce((sum, s) => {
      return sum + s.items.reduce((p, item) => {
        const drink = drinks.find(d => d.id === item.drinkId);
        return p + item.quantity * ((drink ? item.price - drink.costPrice : 0));
      }, 0);
    }, 0);

  const myEmployees = employees.filter(e => e.entityId === currentUser?.id);

  // Subscription check
  const subEnd = currentUser ? new Date(currentUser.subscriptionEnd) : null;
  const daysLeft = subEnd ? Math.ceil((subEnd.getTime() - Date.now()) / (1000 * 3600 * 24)) : 0;
  const isExpired = daysLeft <= 0;
  const isExpiringSoon = daysLeft > 0 && daysLeft <= 3;

  return (
    <div className="space-y-6">
      {/* Subscription alert */}
      {(isExpired || isExpiringSoon) && (
        <div className={`p-4 rounded-2xl border flex items-start gap-3 ${isExpired ? 'bg-red-500/10 border-red-500/30' : 'bg-yellow-500/10 border-yellow-500/30'}`}>
          <AlertTriangle size={20} className={isExpired ? 'text-red-400 shrink-0' : 'text-yellow-400 shrink-0'} />
          <div className="flex-1">
            <p className={`font-semibold text-sm ${isExpired ? 'text-red-400' : 'text-yellow-400'}`}>
              {isExpired ? t('subscriptionExpired') : t('subscriptionExpiringSoon')}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isExpired ? 'Votre accès est limité.' : `Plus que ${daysLeft} jours — Renouvelez maintenant !`}
            </p>
          </div>
          <button
            onClick={() => setCurrentPage('subscription')}
            className="text-xs font-semibold text-orange-400 hover:text-orange-300 whitespace-nowrap"
          >
            {t('requestActivation')}
          </button>
        </div>
      )}

      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black text-foreground">Bonjour, {currentUser?.name.split(' ')[0]} 👋</h2>
          <p className="text-sm text-muted-foreground">{format(new Date(), 'EEEE dd MMMM yyyy')}</p>
        </div>
        <div className="text-2xl">{currentUser?.role === 'bar' ? '🍺' : currentUser?.role === 'depot' ? '🚛' : '👑'}</div>
      </div>

      {/* Stats grid */}
      {currentUser?.role === 'bar' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={ShoppingCart} label={t('todaySales')} value={`${todayRevenue.toLocaleString()} FCFA`} sub={`${todaySales.length} tickets`} color="bg-orange-500" />
          <StatCard icon={TrendingUp} label={t('totalProfit')} value={`${totalProfit.toLocaleString()} FCFA`} color="bg-green-500" />
          <StatCard icon={Clock} label={t('activeSales')} value={pendingCount} sub="paiements en attente" color="bg-blue-500" />
          <StatCard icon={AlertTriangle} label={t('stockAlert')} value={lowStock} sub="produits faibles" color="bg-red-500" />
        </div>
      )}

      {currentUser?.role === 'depot' && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Package} label={t('inventory')} value={drinks.length} sub="produits" color="bg-orange-500" />
          <StatCard icon={Truck} label={t('deliveries')} value={orders.filter(o => o.depotId === currentUser.id && o.status === 'delivered').length} sub="livrées" color="bg-green-500" />
          <StatCard icon={Clock} label={t('pendingOrders')} value={pendingOrders} color="bg-blue-500" />
          <StatCard icon={AlertTriangle} label={t('stockAlert')} value={lowStock} sub="produits faibles" color="bg-red-500" />
        </div>
      )}

      {currentUser?.role === 'admin' && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard icon={Users} label={t('users')} value={3} sub="utilisateurs actifs" color="bg-orange-500" />
          <StatCard icon={Beer} label="Bars" value={1} color="bg-blue-500" />
          <StatCard icon={Truck} label="Dépôts" value={1} color="bg-green-500" />
          <StatCard icon={TrendingUp} label={t('totalRevenue')} value="45 000 FCFA" color="bg-purple-500" />
        </div>
      )}

      {/* Recent sales */}
      {currentUser?.role === 'bar' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-foreground">Ventes récentes</h3>
            <button onClick={() => setCurrentPage('sales')} className="text-xs text-orange-400 hover:text-orange-300">Voir tout</button>
          </div>
          {sales.filter(s => s.barId === currentUser.id).slice(0, 5).length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-sm">Aucune vente pour le moment</div>
          ) : (
            <div className="divide-y divide-border">
              {sales.filter(s => s.barId === currentUser.id).slice(0, 5).map(sale => (
                <div key={sale.id} className="px-5 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{sale.ticketNumber}</p>
                    <p className="text-xs text-muted-foreground">{sale.items.length} articles · {format(new Date(sale.date), 'HH:mm')}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">{sale.total.toLocaleString()} FCFA</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      sale.status === 'paid' ? 'bg-green-500/20 text-green-400' :
                      sale.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {sale.status === 'paid' ? t('paid') : sale.status === 'pending' ? t('pending') : t('changePending')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recent orders */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h3 className="font-bold text-foreground">Commandes récentes</h3>
          <button onClick={() => setCurrentPage('orders')} className="text-xs text-orange-400 hover:text-orange-300">Voir tout</button>
        </div>
        {orders.length === 0 ? (
          <div className="p-6 text-center text-muted-foreground text-sm">Aucune commande</div>
        ) : (
          <div className="divide-y divide-border">
            {orders.slice(0, 3).map(order => (
              <div key={order.id} className="px-5 py-3 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-foreground">{order.barName} → {order.depotName}</p>
                  <p className="text-xs text-muted-foreground">{order.items.length} articles · {format(new Date(order.date), 'dd/MM HH:mm')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">{order.total.toLocaleString()} FCFA</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    order.status === 'accepted' ? 'bg-green-500/20 text-green-400' :
                    order.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                    order.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Employees quick view */}
      {currentUser?.role !== 'admin' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-bold text-foreground">{t('employees')} ({myEmployees.length})</h3>
            <button onClick={() => setCurrentPage('employees')} className="text-xs text-orange-400 hover:text-orange-300">Gérer</button>
          </div>
          {myEmployees.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-sm">{t('noEmployees')}</div>
          ) : (
            <div className="divide-y divide-border">
              {myEmployees.slice(0, 3).map(emp => (
                <div key={emp.id} className="px-5 py-3 flex items-center gap-3">
                  <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold text-sm">
                    {emp.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.role} · {emp.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
