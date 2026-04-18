import { useState } from 'react';
import { Plus, CheckCircle, XCircle, Truck, PackageCheck, ClipboardList } from 'lucide-react';
import { useStore, Order, SaleItem } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Select } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { format } from 'date-fns';

export function OrdersPage() {
  const { currentUser, users, drinks, orders, addOrder, updateOrder, addNotification } = useStore();
  const t = useT();
  const [showNew, setShowNew] = useState(false);
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [selectedDepot, setSelectedDepot] = useState('');
  const [payMethod, setPayMethod] = useState('cash');
  const [filterStatus, setFilterStatus] = useState('all');

  const depots = users.filter(u => u.role === 'depot');

  const myOrders = currentUser?.role === 'admin'
    ? orders
    : orders.filter(o => o.barId === currentUser?.id || o.depotId === currentUser?.id);

  const filtered = filterStatus === 'all' ? myOrders : myOrders.filter(o => o.status === filterStatus);

  const addToCart = (drink: typeof drinks[0]) => {
    setCart(prev => {
      const exists = prev.find(i => i.drinkId === drink.id);
      if (exists) return prev.map(i => i.drinkId === drink.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { drinkId: drink.id, drinkName: drink.name, quantity: 1, price: drink.costPrice }];
    });
  };

  const updateQty = (drinkId: string, qty: number) => {
    if (qty <= 0) { setCart(prev => prev.filter(i => i.drinkId !== drinkId)); return; }
    setCart(prev => prev.map(i => i.drinkId === drinkId ? { ...i, quantity: qty } : i));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleSubmitOrder = () => {
    if (!selectedDepot || cart.length === 0 || !currentUser) return;
    const depot = users.find(u => u.id === selectedDepot);
    const order: Order = {
      id: `order-${Date.now()}`,
      barId: currentUser.id,
      barName: currentUser.businessName,
      depotId: selectedDepot,
      depotName: depot?.businessName || 'Dépôt',
      items: cart,
      total,
      status: 'pending',
      date: new Date().toISOString(),
      paymentMethod: payMethod as any,
    };
    addOrder(order);
    addNotification({
      id: `notif-order-${Date.now()}`,
      userId: selectedDepot,
      type: 'order',
      title: 'Commande envoyée',
      message: `Commande de ${total.toLocaleString()} FCFA envoyée à ${depot?.businessName}`,
      date: new Date().toISOString(),
      read: false,
      linkId: order.id,
    });
    setCart([]);
    setSelectedDepot('');
    setShowNew(false);
  };

  const handleAccept = (order: Order) => {
    updateOrder(order.id, { status: 'accepted' });
    addNotification({
      id: `notif-accept-${Date.now()}`,
      userId: order.barId,
      type: 'order',
      title: 'Commande acceptée',
      message: `Votre commande de ${order.barName} a été acceptée`,
      date: new Date().toISOString(),
      read: false,
      linkId: order.id,
    });
  };

  const handleReject = (order: Order) => {
    updateOrder(order.id, { status: 'rejected' });
  };

  const handleDeliver = (order: Order) => {
    updateOrder(order.id, { status: 'delivered', deliveryDate: new Date().toISOString() });
    addNotification({
      id: `notif-deliver-${Date.now()}`,
      userId: order.barId,
      type: 'order',
      title: 'Commande livrée',
      message: `Votre commande de ${order.depotName} a été livrée`,
      date: new Date().toISOString(),
      read: false,
    });
  };

  const handleConfirm = (order: Order) => {
    updateOrder(order.id, { status: 'confirmed' });
  };

  const statusBadge = (s: Order['status']) => {
    const map: Record<Order['status'], { variant: any; label: string }> = {
      pending: { variant: 'warning', label: t('pending') },
      accepted: { variant: 'success', label: t('accepted') },
      rejected: { variant: 'danger', label: t('rejected') },
      delivered: { variant: 'info', label: t('delivered') },
      confirmed: { variant: 'success', label: t('confirmed') },
    };
    return <Badge variant={map[s].variant}>{map[s].label}</Badge>;
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'accepted', 'delivered', 'confirmed', 'rejected'].map(s => (
            <button key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filterStatus === s ? 'bg-orange-500 text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
              {s === 'all' ? t('all') : s}
            </button>
          ))}
        </div>
        {currentUser?.role === 'bar' && (
          <Button icon={<Plus size={16} />} onClick={() => setShowNew(true)}>{t('newOrder')}</Button>
        )}
      </div>

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center text-muted-foreground">
            <ClipboardList size={40} className="mx-auto mb-2 opacity-30" />
            {t('noData')}
          </div>
        ) : (
          filtered.map(order => (
            <div key={order.id} className="bg-card border border-border rounded-2xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-foreground">{order.barName}</p>
                  <p className="text-xs text-muted-foreground">→ {order.depotName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(order.date), 'dd/MM/yyyy HH:mm')}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-foreground">{order.total.toLocaleString()} FCFA</p>
                  {statusBadge(order.status)}
                </div>
              </div>

              <div className="space-y-1 mb-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs text-muted-foreground">
                    <span>{item.drinkName} × {item.quantity}</span>
                    <span>{(item.price * item.quantity).toLocaleString()} FCFA</span>
                  </div>
                ))}
              </div>

              {order.paymentMethod && (
                <p className="text-xs text-muted-foreground mb-3">
                  💳 Paiement: {order.paymentMethod === 'cash' ? 'Espèces' : order.paymentMethod === 'airtel' ? 'Airtel Money' : 'Moov Money'}
                </p>
              )}

              {order.deliveryDate && (
                <p className="text-xs text-muted-foreground mb-3">
                  🚚 Livré le: {format(new Date(order.deliveryDate), 'dd/MM/yyyy HH:mm')}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                {currentUser?.role === 'depot' && order.status === 'pending' && (
                  <>
                    <Button size="sm" variant="success" icon={<CheckCircle size={14} />} onClick={() => handleAccept(order)}>
                      {t('accept')}
                    </Button>
                    <Button size="sm" variant="danger" icon={<XCircle size={14} />} onClick={() => handleReject(order)}>
                      Refuser
                    </Button>
                  </>
                )}
                {currentUser?.role === 'depot' && order.status === 'accepted' && (
                  <Button size="sm" variant="primary" icon={<Truck size={14} />} onClick={() => handleDeliver(order)}>
                    Marquer livré
                  </Button>
                )}
                {currentUser?.role === 'bar' && order.status === 'delivered' && (
                  <Button size="sm" variant="success" icon={<PackageCheck size={14} />} onClick={() => handleConfirm(order)}>
                    {t('confirmDelivery')}
                  </Button>
                )}
                {currentUser?.role === 'admin' && order.status === 'pending' && (
                  <>
                    <Button size="sm" variant="success" onClick={() => handleAccept(order)}>{t('accept')}</Button>
                    <Button size="sm" variant="danger" onClick={() => handleReject(order)}>Refuser</Button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Order Modal */}
      <Modal open={showNew} onClose={() => { setShowNew(false); setCart([]); }} title={t('newOrder')} size="lg">
        <div className="space-y-4">
          <Select
            label="Choisir le dépôt"
            value={selectedDepot}
            onChange={e => setSelectedDepot(e.target.value)}
            options={[{ value: '', label: '-- Sélectionner dépôt --' }, ...depots.map(d => ({ value: d.id, label: d.businessName }))]}
          />

          <p className="text-sm font-semibold text-foreground">Produits à commander :</p>
          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
            {drinks.map(drink => (
              <button key={drink.id} onClick={() => addToCart(drink)}
                className="flex items-center gap-2 p-2 bg-muted hover:bg-muted/70 rounded-xl text-left">
                <span className="text-xl">{drink.image}</span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{drink.name}</p>
                  <p className="text-xs text-orange-400">{drink.costPrice.toLocaleString()} FCFA</p>
                </div>
              </button>
            ))}
          </div>

          {cart.length > 0 && (
            <div className="bg-muted rounded-xl p-3 space-y-2">
              {cart.map(item => (
                <div key={item.drinkId} className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground flex-1 truncate">{item.drinkName}</span>
                  <button onClick={() => updateQty(item.drinkId, item.quantity - 1)} className="w-6 h-6 rounded bg-card text-foreground flex items-center justify-center">-</button>
                  <span className="text-sm font-bold w-6 text-center">{item.quantity}</span>
                  <button onClick={() => updateQty(item.drinkId, item.quantity + 1)} className="w-6 h-6 rounded bg-card text-foreground flex items-center justify-center">+</button>
                  <span className="text-xs font-semibold text-foreground w-20 text-right">{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="border-t border-border pt-2 flex justify-between">
                <span className="font-bold text-foreground">{t('total')}</span>
                <span className="font-black text-orange-400">{total.toLocaleString()} FCFA</span>
              </div>
            </div>
          )}

          <Select
            label="Mode de paiement"
            value={payMethod}
            onChange={e => setPayMethod(e.target.value)}
            options={[
              { value: 'cash', label: 'Espèces' },
              { value: 'airtel', label: 'Airtel Money' },
              { value: 'moov', label: 'Moov Money' },
            ]}
          />

          <Button variant="primary" className="w-full" onClick={handleSubmitOrder} disabled={!selectedDepot || cart.length === 0}>
            <Plus size={16} /> Envoyer la commande
          </Button>
        </div>
      </Modal>
    </div>
  );
}
