import { useState } from 'react';
import { Plus, Trash2, Check, Clock, Coins, ShoppingCart, Receipt } from 'lucide-react';
import { useStore, Sale, SaleItem } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { format } from 'date-fns';

let ticketCounter = 3;

export function SalesPage() {
  const { currentUser, drinks, sales, addSale, updateSale, addNotification } = useStore();
  const t = useT();
  const [showNew, setShowNew] = useState(false);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [amountPaid, setAmountPaid] = useState('');
  const [clientName, setClientName] = useState('');
  const [searchDrink, setSearchDrink] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'paid' | 'pending' | 'change_pending'>('all');
  const [showPayModal, setShowPayModal] = useState<Sale | null>(null);
  const [payAmount, setPayAmount] = useState('');

  const mySales = sales.filter(s => s.barId === currentUser?.id);
  const filtered = filterStatus === 'all' ? mySales : mySales.filter(s => s.status === filterStatus);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const paid = parseFloat(amountPaid) || 0;
  const change = paid - total;

  const addToCart = (drink: typeof drinks[0]) => {
    setCart(prev => {
      const exists = prev.find(i => i.drinkId === drink.id);
      if (exists) return prev.map(i => i.drinkId === drink.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { drinkId: drink.id, drinkName: drink.name, quantity: 1, price: drink.price }];
    });
  };

  const removeFromCart = (drinkId: string) => setCart(prev => prev.filter(i => i.drinkId !== drinkId));
  const updateQty = (drinkId: string, qty: number) => {
    if (qty <= 0) { removeFromCart(drinkId); return; }
    setCart(prev => prev.map(i => i.drinkId === drinkId ? { ...i, quantity: qty } : i));
  };

  const handleValidate = (payLater = false) => {
    if (cart.length === 0) return;
    ticketCounter++;
    const sale: Sale = {
      id: `sale-${Date.now()}`,
      ticketNumber: `T-${String(ticketCounter).padStart(3, '0')}`,
      items: cart,
      total,
      amountPaid: payLater ? 0 : paid,
      change: payLater ? 0 : Math.max(0, change),
      status: payLater ? 'pending' : (change > 0 ? 'change_pending' : 'paid'),
      date: new Date().toISOString(),
      clientName: clientName || undefined,
      barId: currentUser!.id,
    };
    addSale(sale);
    addNotification({
      id: `notif-${Date.now()}`,
      userId: currentUser!.id,
      type: 'alert',
      title: 'Vente enregistrée',
      message: `Ticket ${sale.ticketNumber} — ${total.toLocaleString()} FCFA`,
      date: new Date().toISOString(),
      read: false,
    });
    setCart([]);
    setAmountPaid('');
    setClientName('');
    setShowNew(false);
  };

  const handlePay = (sale: Sale) => {
    const amount = parseFloat(payAmount) || 0;
    const ch = amount - sale.total;
    updateSale(sale.id, {
      amountPaid: amount,
      change: Math.max(0, ch),
      status: ch > 0 ? 'change_pending' : 'paid',
    });
    setShowPayModal(null);
    setPayAmount('');
  };

  const handleChangeGiven = (sale: Sale) => {
    updateSale(sale.id, { status: 'paid', change: 0 });
  };

  const filteredDrinks = drinks.filter(d => d.name.toLowerCase().includes(searchDrink.toLowerCase()));

  const statusBadge = (s: Sale['status']) => {
    if (s === 'paid') return <Badge variant="success">{t('paid')}</Badge>;
    if (s === 'pending') return <Badge variant="warning">{t('pending')}</Badge>;
    return <Badge variant="info">{t('changePending')}</Badge>;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {(['all', 'paid', 'pending', 'change_pending'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filterStatus === s ? 'bg-orange-500 text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
            >
              {s === 'all' ? t('all') : s === 'paid' ? t('paid') : s === 'pending' ? t('pending') : t('changePending')}
            </button>
          ))}
        </div>
        <Button icon={<Plus size={16} />} onClick={() => setShowNew(true)}>
          {t('newSale')}
        </Button>
      </div>

      {/* Sales list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            <ShoppingCart size={32} className="mx-auto mb-2 opacity-30" />
            <p>{t('noData')}</p>
          </div>
        ) : (
          filtered.map(sale => (
            <div key={sale.id} className="bg-card border border-border rounded-2xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-foreground">{sale.ticketNumber}</span>
                    {statusBadge(sale.status)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(sale.date), 'dd/MM/yyyy HH:mm')}
                    {sale.clientName && ` · ${sale.clientName}`}
                  </p>
                </div>
                <p className="text-lg font-black text-foreground">{sale.total.toLocaleString()} FCFA</p>
              </div>

              <div className="space-y-1 mb-3">
                {sale.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs text-muted-foreground">
                    <span>{item.drinkName} × {item.quantity}</span>
                    <span>{(item.price * item.quantity).toLocaleString()} FCFA</span>
                  </div>
                ))}
              </div>

              {sale.status === 'change_pending' && (
                <div className="flex items-center justify-between p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl mb-3">
                  <div className="flex items-center gap-2">
                    <Coins size={16} className="text-blue-400" />
                    <span className="text-sm font-semibold text-blue-400">
                      Monnaie à rendre: {sale.change.toLocaleString()} FCFA
                    </span>
                  </div>
                  <Button size="sm" variant="success" onClick={() => handleChangeGiven(sale)}>
                    <Check size={12} /> Rendu
                  </Button>
                </div>
              )}

              {sale.status === 'pending' && (
                <Button size="sm" variant="primary" onClick={() => { setShowPayModal(sale); setPayAmount(''); }}>
                  <Check size={14} /> Encaisser
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      {/* New Sale Modal */}
      <Modal open={showNew} onClose={() => { setShowNew(false); setCart([]); }} title={t('newSale')} size="lg">
        <div className="space-y-4">
          {/* Drink search */}
          <Input placeholder={t('search')} value={searchDrink} onChange={e => setSearchDrink(e.target.value)} />

          {/* Drinks grid */}
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
            {filteredDrinks.map(drink => (
              <button
                key={drink.id}
                onClick={() => addToCart(drink)}
                className="flex items-center gap-2 p-2.5 bg-muted hover:bg-muted/70 rounded-xl text-left transition-colors"
              >
                <span className="text-2xl">{drink.image}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{drink.name}</p>
                  <p className="text-xs text-orange-400">{drink.price.toLocaleString()} FCFA</p>
                </div>
              </button>
            ))}
          </div>

          {/* Cart */}
          {cart.length > 0 && (
            <div className="bg-muted rounded-xl p-3 space-y-2">
              <p className="text-sm font-bold text-foreground">{t('ticket')}</p>
              {cart.map(item => (
                <div key={item.drinkId} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground flex-1 truncate">{item.drinkName}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item.drinkId, item.quantity - 1)} className="w-6 h-6 rounded bg-card text-foreground text-sm flex items-center justify-center">-</button>
                    <span className="text-sm font-bold text-foreground w-6 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.drinkId, item.quantity + 1)} className="w-6 h-6 rounded bg-card text-foreground text-sm flex items-center justify-center">+</button>
                  </div>
                  <span className="text-xs font-semibold text-foreground w-20 text-right">{(item.price * item.quantity).toLocaleString()}</span>
                  <button onClick={() => removeFromCart(item.drinkId)} className="text-red-400"><Trash2 size={14} /></button>
                </div>
              ))}
              <div className="border-t border-border pt-2 flex justify-between">
                <span className="font-bold text-foreground">{t('total')}</span>
                <span className="font-black text-orange-400">{total.toLocaleString()} FCFA</span>
              </div>
            </div>
          )}

          {cart.length > 0 && (
            <>
              <Input label={`${t('amountPaid')} (FCFA)`} type="number" value={amountPaid} onChange={e => setAmountPaid(e.target.value)} placeholder="0" />
              {paid > 0 && paid >= total && (
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <Coins size={16} className="text-green-400" />
                  <span className="text-sm font-semibold text-green-400">{t('change')}: {change.toLocaleString()} FCFA</span>
                </div>
              )}
              <Input label="Nom du client (optionnel)" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Client..." />

              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1" icon={<Clock size={16} />} onClick={() => handleValidate(true)}>
                  {t('payLater')}
                </Button>
                <Button variant="primary" className="flex-1" icon={<Check size={16} />} onClick={() => handleValidate(false)} disabled={paid < total && paid > 0}>
                  {t('validate')}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Pay modal */}
      <Modal open={!!showPayModal} onClose={() => setShowPayModal(null)} title="Encaissement" size="sm">
        {showPayModal && (
          <div className="space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">{showPayModal.ticketNumber}</p>
              <p className="text-2xl font-black text-foreground">{showPayModal.total.toLocaleString()} FCFA</p>
            </div>
            <Input label={`${t('amountPaid')} (FCFA)`} type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="0" />
            {parseFloat(payAmount) >= showPayModal.total && (
              <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                <p className="text-sm text-green-400 font-semibold">
                  Monnaie: {(parseFloat(payAmount) - showPayModal.total).toLocaleString()} FCFA
                </p>
              </div>
            )}
            <Button variant="primary" className="w-full" onClick={() => handlePay(showPayModal)} disabled={parseFloat(payAmount) < showPayModal.total}>
              <Receipt size={16} /> Valider le paiement
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
