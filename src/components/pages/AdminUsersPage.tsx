import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';

export function AdminUsersPage() {
  const { users, blockUser, unblockUser, deleteUser, setCurrentPage } = useStore();
  const clients = users.filter((u) => u.role !== 'admin');

  return (
    <div className="space-y-4">
      {clients.map((user) => (
        <div key={user.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-orange-500/20 text-orange-400 font-bold flex items-center justify-center shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-foreground">{user.businessName}</p>
            <p className="text-xs text-muted-foreground">{user.email} · {user.role}</p>
            <p className={`text-xs mt-1 ${user.isBlocked ? 'text-red-400' : 'text-green-400'}`}>
              {user.isBlocked ? 'Bloque' : 'Actif'}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap justify-end">
            {user.isBlocked ? (
              <Button size="sm" variant="success" onClick={() => unblockUser(user.id)}>Debloquer</Button>
            ) : (
              <Button size="sm" variant="danger" onClick={() => blockUser(user.id)}>Bloquer</Button>
            )}
            <Button size="sm" variant="secondary" onClick={() => setCurrentPage('subscription')}>
              Abonnement
            </Button>
            <Button size="sm" variant="danger" onClick={() => deleteUser(user.id)}>Supprimer</Button>
          </div>
        </div>
      ))}
      {clients.length === 0 && (
        <div className="bg-card border border-border rounded-2xl p-10 text-center text-muted-foreground text-sm">
          Aucun utilisateur
        </div>
      )}
    </div>
  );
}
