import { useMemo } from 'react';
import { useStore } from '../../store/useStore';
import { format } from 'date-fns';
import { Button } from '../ui/Button';

interface TransactionRow {
  id: string;
  type: 'sale' | 'order';
  amount: number;
  status: string;
  date: string;
  details: string;
}

function downloadCSV(rows: TransactionRow[]) {
  const headers = ['id', 'type', 'amount', 'status', 'date', 'details'];
  const lines = rows.map((r) => [r.id, r.type, String(r.amount), r.status, r.date, r.details].join(','));
  const csv = [headers.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transactions-${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function TransactionsPage() {
  const { currentUser, sales, orders } = useStore();

  const rows = useMemo(() => {
    const salesRows: TransactionRow[] = sales
      .filter((s) => currentUser?.role === 'admin' || s.barId === currentUser?.id)
      .map((s) => ({
        id: s.id,
        type: 'sale',
        amount: s.total,
        status: s.status,
        date: s.date,
        details: s.ticketNumber,
      }));

    const orderRows: TransactionRow[] = orders
      .filter((o) => currentUser?.role === 'admin' || o.barId === currentUser?.id || o.depotId === currentUser?.id)
      .map((o) => ({
        id: o.id,
        type: 'order',
        amount: o.total,
        status: o.status,
        date: o.date,
        details: `${o.barName} -> ${o.depotName}`,
      }));

    return [...salesRows, ...orderRows].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [currentUser, sales, orders]);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button variant="secondary" onClick={() => downloadCSV(rows)}>Exporter CSV</Button>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="divide-y divide-border">
          {rows.map((row) => (
            <div key={row.id} className="px-4 py-3 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-foreground">{row.type.toUpperCase()} · {row.details}</p>
                <p className="text-xs text-muted-foreground">{format(new Date(row.date), 'dd/MM/yyyy HH:mm')}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-foreground">{row.amount.toLocaleString()} FCFA</p>
                <p className="text-xs text-muted-foreground">{row.status}</p>
              </div>
            </div>
          ))}
          {rows.length === 0 && <div className="p-10 text-center text-muted-foreground text-sm">Aucune transaction</div>}
        </div>
      </div>
    </div>
  );
}
