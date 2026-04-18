import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';

export function SettingsPage() {
  const { currentUser, darkMode, setDarkMode, lang, setLang } = useStore();
  const [syncedAt, setSyncedAt] = useState<string | null>(null);
  const [restoredAt, setRestoredAt] = useState<string | null>(null);

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-bold text-foreground mb-3">Profil</h3>
        <div className="space-y-2 text-sm">
          <p className="text-foreground"><span className="text-muted-foreground">Nom:</span> {currentUser?.name}</p>
          <p className="text-foreground"><span className="text-muted-foreground">Business:</span> {currentUser?.businessName}</p>
          <p className="text-foreground"><span className="text-muted-foreground">Email:</span> {currentUser?.email}</p>
          <p className="text-foreground"><span className="text-muted-foreground">Role:</span> {currentUser?.role}</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-bold text-foreground mb-3">Preferences</h3>
        <div className="flex gap-3 flex-wrap">
          <Button variant={darkMode ? 'primary' : 'secondary'} onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? 'Mode sombre actif' : 'Activer mode sombre'}
          </Button>
          <Button variant="secondary" onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}>
            Langue: {lang.toUpperCase()}
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <h3 className="font-bold text-foreground mb-3">Sauvegarde Cloud</h3>
        <p className="text-sm text-muted-foreground mb-3">
          Simule la synchronisation automatique Google Drive/Cloud lors de la connexion Google.
        </p>
        <div className="flex gap-3 flex-wrap">
          <Button
            variant="primary"
            onClick={() => setSyncedAt(new Date().toLocaleString())}
          >
            Synchroniser maintenant
          </Button>
          <Button
            variant="secondary"
            onClick={() => setRestoredAt(new Date().toLocaleString())}
          >
            Restaurer les donnees
          </Button>
        </div>
        {syncedAt && <p className="text-xs text-green-400 mt-3">Derniere synchro: {syncedAt}</p>}
        {restoredAt && <p className="text-xs text-blue-400 mt-1">Derniere restauration: {restoredAt}</p>}
      </div>
    </div>
  );
}
