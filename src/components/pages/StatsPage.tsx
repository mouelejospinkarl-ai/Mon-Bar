import { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export function StatsPage() {
  const { currentUser, sales, orders, employees } = useStore();

  const mySales = sales.filter((s) => currentUser?.role === 'admin' || s.barId === currentUser?.id);
  const myOrders = orders.filter(
    (o) => currentUser?.role === 'admin' || o.barId === currentUser?.id || o.depotId === currentUser?.id
  );

  const monthlySales = useMemo(() => {
    const buckets = new Map<string, number>();
    mySales.forEach((sale) => {
      const d = new Date(sale.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      buckets.set(key, (buckets.get(key) || 0) + sale.total);
    });
    return [...buckets.entries()].map(([month, total]) => ({ month, total })).slice(-6);
  }, [mySales]);

  const totalRevenue = mySales.reduce((sum, s) => sum + s.total, 0);
  const pendingOrders = myOrders.filter((o) => o.status === 'pending').length;
  const managedEmployees = employees.filter((e) => currentUser?.role === 'admin' || e.entityId === currentUser?.id).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs text-muted-foreground">Revenus</p>
          <p className="text-xl font-black text-foreground">{totalRevenue.toLocaleString()} FCFA</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs text-muted-foreground">Commandes en attente</p>
          <p className="text-xl font-black text-foreground">{pendingOrders}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="text-xs text-muted-foreground">Employes actifs</p>
          <p className="text-xl font-black text-foreground">{managedEmployees}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-4">
        <h3 className="font-bold text-foreground mb-4">Performance mensuelle</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlySales}>
              <XAxis dataKey="month" stroke="#8f8f8f" />
              <YAxis stroke="#8f8f8f" />
              <Tooltip formatter={(value) => `${Number(value).toLocaleString()} FCFA`} />
              <Bar dataKey="total" fill="#ff8c00" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
