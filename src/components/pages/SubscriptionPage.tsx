import { useState } from 'react';
import { Clock, CheckCircle, AlertTriangle, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore, SubscriptionRequest } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { format } from 'date-fns';

const PLANS = [
  { id: '1month', label: '1 mois', price: 15000, months: 1 },
  { id: '3months', label: '3 mois', price: 20000, months: 3 },
  { id: '6months', label: '6 mois', price: 50000, months: 6 },
  { id: '1year', label: '1 an', price: 120000, months: 12 },
] as const;

export function SubscriptionPage() {
  const { currentUser, subscriptionRequests, addSubscriptionRequest, updateSubscriptionRequest, updateUserSubscription, users, addNotification } = useStore();
  const t = useT();
  const [showRequest, setShowRequest] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof PLANS[number] | null>(null);
  const [requestSent, setRequestSent] = useState(false);
  const [adminExtend, setAdminExtend] = useState<string | null>(null);
  const [extendMonths, setExtendMonths] = useState(1);

  if (!currentUser) return null;

  const subEnd = new Date(currentUser.subscriptionEnd);
  const daysLeft = Math.ceil((subEnd.getTime() - Date.now()) / (1000 * 3600 * 24));
  const isExpired = daysLeft <= 0;
  const isExpiringSoon = daysLeft > 0 && daysLeft <= 3;
  // const isTrial = new Date(currentUser.trialEnd) > new Date() && isExpired;

  const myPendingRequest = subscriptionRequests.find(r => r.userId === currentUser.id && r.status === 'pending');

  const handleRequest = () => {
    if (!selectedPlan) return;
    const req: SubscriptionRequest = {
      id: `req-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userEmail: currentUser.email,
      duration: selectedPlan.id,
      amount: selectedPlan.price,
      status: 'pending',
      date: new Date().toISOString(),
    };
    addSubscriptionRequest(req);
    addNotification({
      id: `notif-sub-${Date.now()}`,
      userId: currentUser.id,
      type: 'subscription',
      title: 'Demande envoyée',
      message: `Votre demande d'abonnement ${selectedPlan.label} est en attente de validation`,
      date: new Date().toISOString(),
      read: false,
    });
    addNotification({
      id: `notif-sub-admin-${Date.now()}`,
      userId: 'admin-001',
      type: 'subscription',
      title: 'Nouvelle demande abonnement',
      message: `${currentUser.businessName} a demande le plan ${selectedPlan.label}`,
      date: new Date().toISOString(),
      read: false,
    });
    setRequestSent(true);
    setShowRequest(false);
  };

  // Admin view
  const isAdmin = currentUser.role === 'admin';
  const pendingRequests = subscriptionRequests.filter(r => r.status === 'pending');

  const handleApprove = (req: SubscriptionRequest) => {
    const plan = PLANS.find(p => p.id === req.duration);
    if (!plan) return;
    updateSubscriptionRequest(req.id, { status: 'approved' });
    updateUserSubscription(req.userId, plan.months);
    addNotification({
      id: `notif-approve-${Date.now()}`,
      userId: req.userId,
      type: 'subscription',
      title: 'Abonnement activé',
      message: `L'abonnement de ${req.userName} a été activé (${plan.label})`,
      date: new Date().toISOString(),
      read: false,
    });
  };

  const handleReject = (req: SubscriptionRequest) => {
    updateSubscriptionRequest(req.id, { status: 'rejected' });
  };

  const handleAdminExtend = (userId: string, months: number) => {
    updateUserSubscription(userId, months);
    setAdminExtend(null);
    addNotification({
      id: `notif-extend-${Date.now()}`,
      userId,
      type: 'subscription',
      title: 'Abonnement prolongé',
      message: `Abonnement prolongé de ${months} mois`,
      date: new Date().toISOString(),
      read: false,
    });
  };

  const clientUsers = users.filter(u => u.role !== 'admin');

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      {isAdmin ? (
        <>
          {/* Admin view */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground mb-4">📋 Demandes d'abonnement en attente ({pendingRequests.length})</h3>
            {pendingRequests.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucune demande en attente</p>
            ) : (
              <div className="space-y-3">
                {pendingRequests.map(req => {
                  const plan = PLANS.find(p => p.id === req.duration);
                  return (
                    <div key={req.id} className="p-4 bg-muted rounded-xl">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold text-foreground">{req.userName}</p>
                          <p className="text-xs text-muted-foreground">{req.userEmail}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{format(new Date(req.date), 'dd/MM/yyyy HH:mm')}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-orange-400">{req.amount.toLocaleString()} FCFA</p>
                          <p className="text-xs text-muted-foreground">{plan?.label}</p>
                          <Badge variant="warning">En attente</Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="success" icon={<CheckCircle size={14} />} onClick={() => handleApprove(req)}>
                          {t('approve')}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleReject(req)}>
                          {t('reject')}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* All users subscriptions */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground mb-4">👥 Abonnements utilisateurs</h3>
            <div className="space-y-3">
              {clientUsers.map(user => {
                const end = new Date(user.subscriptionEnd);
                const days = Math.ceil((end.getTime() - Date.now()) / (1000 * 3600 * 24));
                return (
                  <div key={user.id} className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                    <div className="w-9 h-9 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400 font-bold shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-foreground text-sm">{user.businessName}</p>
                      <p className="text-xs text-muted-foreground">{user.role} · {user.email}</p>
                      <p className={`text-xs font-semibold mt-0.5 ${days <= 0 ? 'text-red-400' : days <= 3 ? 'text-yellow-400' : 'text-green-400'}`}>
                        {days <= 0 ? '❌ Expiré' : `✅ ${days} jours restants`}
                      </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={() => setAdminExtend(user.id)}>
                      +{t('extend')}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* History */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground mb-4">📜 Historique complet</h3>
            {subscriptionRequests.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucune demande</p>
            ) : (
              <div className="space-y-2">
                {subscriptionRequests.map(req => (
                  <div key={req.id} className="flex items-center justify-between p-3 bg-muted rounded-xl">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{req.userName}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(req.date), 'dd/MM/yyyy')} · {req.amount.toLocaleString()} FCFA</p>
                    </div>
                    <Badge variant={req.status === 'approved' ? 'success' : req.status === 'rejected' ? 'danger' : 'warning'}>
                      {req.status === 'approved' ? 'Approuvé' : req.status === 'rejected' ? 'Rejeté' : 'En attente'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Status card */}
          <div className={`p-5 rounded-2xl border ${isExpired ? 'bg-red-500/10 border-red-500/30' : isExpiringSoon ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-green-500/10 border-green-500/30'}`}>
            <div className="flex items-center gap-3 mb-3">
              {isExpired
                ? <AlertTriangle size={24} className="text-red-400" />
                : isExpiringSoon
                ? <Clock size={24} className="text-yellow-400" />
                : <CheckCircle size={24} className="text-green-400" />}
              <div>
                <p className={`font-bold text-lg ${isExpired ? 'text-red-400' : isExpiringSoon ? 'text-yellow-400' : 'text-green-400'}`}>
                  {isExpired ? t('subscriptionExpired') : isExpiringSoon ? t('subscriptionExpiringSoon') : t('subscriptionActive')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {isExpired ? 'Votre accès est limité' : `${t('expiresOn')} ${format(subEnd, 'dd/MM/yyyy')} — ${daysLeft} ${t('daysLeft')}`}
                </p>
              </div>
            </div>
          </div>

          {/* Pending request */}
          {myPendingRequest && (
            <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-2xl flex items-center gap-3">
              <Clock size={20} className="text-yellow-400 shrink-0" />
              <div>
                <p className="font-semibold text-yellow-400">{t('pending_req')}</p>
                <p className="text-xs text-muted-foreground">
                  {PLANS.find(p => p.id === myPendingRequest.duration)?.label} · {myPendingRequest.amount.toLocaleString()} FCFA
                </p>
                <p className="text-xs text-muted-foreground">Envoyée le {format(new Date(myPendingRequest.date), 'dd/MM à HH:mm')}</p>
              </div>
            </div>
          )}

          {requestSent && (
            <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-2xl flex items-center gap-3">
              <CheckCircle size={20} className="text-green-400" />
              <p className="text-sm text-green-400 font-semibold">{t('requestSent')}</p>
            </div>
          )}

          {/* Plans */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground mb-4">💰 {t('plans')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {PLANS.map(plan => (
                <div key={plan.id} className="p-4 bg-muted rounded-xl text-center border-2 border-transparent">
                  <p className="font-bold text-foreground">{plan.label}</p>
                  <p className="text-xl font-black text-orange-400 my-2">{plan.price.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">FCFA</p>
                </div>
              ))}
            </div>
          </div>

          {/* Payment info */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <h3 className="font-bold text-foreground mb-4">📱 {t('paymentInfo')}</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-muted rounded-xl">
                <Phone size={20} className="text-orange-400 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-foreground">{t('paymentNumber')}</p>
                  <p className="text-xs text-muted-foreground">{t('paymentName')}</p>
                </div>
              </div>

              <div className="p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-sm text-orange-300">
                ⚠️ Après paiement, cliquez sur "Demander activation". L'admin activera votre abonnement.
              </div>

              <div className="flex gap-3">
                <Button
                  variant="primary"
                  className="flex-1"
                  icon={<Send size={16} />}
                  onClick={() => setShowRequest(true)}
                  disabled={!!myPendingRequest}
                >
                  {t('requestActivation')}
                </Button>
                <a
                  href={`https://wa.me/241077149726?text=Bonjour, je souhaite activer mon abonnement BarDepot Pro pour ${currentUser.businessName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm transition-colors"
                >
                  <MessageCircle size={16} />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Request modal */}
      <Modal open={showRequest} onClose={() => setShowRequest(false)} title="Demande d'activation" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Choisissez la durée d'abonnement souhaitée :</p>
          <div className="grid grid-cols-2 gap-3">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan)}
                className={`p-3 rounded-xl border-2 text-center transition-all ${selectedPlan?.id === plan.id ? 'border-orange-500 bg-orange-500/10' : 'border-border bg-muted'}`}
              >
                <p className="font-bold text-foreground text-sm">{plan.label}</p>
                <p className="text-orange-400 font-black">{plan.price.toLocaleString()} FCFA</p>
              </button>
            ))}
          </div>
          <div className="p-3 bg-muted rounded-xl text-sm text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">📱 Payer via Airtel Money :</p>
            <p>Numéro : <span className="text-orange-400 font-bold">077149726</span></p>
            <p>Nom : Mouele Jospin</p>
          </div>
          <Button variant="primary" className="w-full" onClick={handleRequest} disabled={!selectedPlan}>
            <Send size={16} /> Envoyer la demande
          </Button>
        </div>
      </Modal>

      {/* Admin extend modal */}
      <Modal open={!!adminExtend} onClose={() => setAdminExtend(null)} title="Prolonger abonnement" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Choisissez la durée à ajouter :</p>
          <div className="grid grid-cols-2 gap-3">
            {PLANS.map(plan => (
              <button
                key={plan.id}
                onClick={() => setExtendMonths(plan.months)}
                className={`p-3 rounded-xl border-2 text-center transition-all ${extendMonths === plan.months ? 'border-orange-500 bg-orange-500/10' : 'border-border bg-muted'}`}
              >
                <p className="font-bold text-foreground text-sm">+{plan.label}</p>
                <p className="text-xs text-muted-foreground">{plan.price.toLocaleString()} FCFA</p>
              </button>
            ))}
          </div>
          <Button variant="primary" className="w-full" onClick={() => adminExtend && handleAdminExtend(adminExtend, extendMonths)}>
            <CheckCircle size={16} /> Prolonger
          </Button>
        </div>
      </Modal>
    </div>
  );
}
