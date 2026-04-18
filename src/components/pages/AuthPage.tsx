import { useState } from 'react';
import { Beer, Mail, Lock, User, Phone, MapPin, Building2, Globe, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { useStore, UserRole, User as UserType } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function AuthPage() {
  const { login, lang, setLang, users, addUser } = useStore();
  const t = useT();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Register state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regBusiness, setRegBusiness] = useState('');
  const [regLocation, setRegLocation] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('bar');

  const handleLogin = async () => {
    setError('');
    if (!email || !password) { setError('Veuillez remplir tous les champs'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const passwordMap: Record<string, string> = {
      'admin@bar.com': 'Admin123!',
      'bar@test.com': '123456',
      'depot@test.com': '123456',
    };
    const found = users.find(u => u.email === email);
    if (!found || passwordMap[email] !== password) {
      setError('Email ou mot de passe incorrect');
      setLoading(false);
      return;
    }
    if (found.isBlocked) {
      setError('Votre compte est bloqué. Contactez l\'administrateur.');
      setLoading(false);
      return;
    }
    login(found);
    setLoading(false);
  };

  const handleRegister = async () => {
    setError('');
    if (!regName || !email || !password || !regPhone || !regBusiness || !regLocation) {
      setError('Veuillez remplir tous les champs');
      return;
    }
    if (users.find(u => u.email === email)) {
      setError('Cet email est déjà utilisé');
      return;
    }
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const trialEnd = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    const newUser: UserType = {
      id: `user-${Date.now()}`,
      name: regName,
      email,
      phone: regPhone,
      businessName: regBusiness,
      location: regLocation,
      role: regRole,
      subscriptionEnd: trialEnd,
      trialEnd,
      isBlocked: false,
    };
    addUser(newUser);
    login(newUser);
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const barUser = users.find(u => u.role === 'bar');
    if (barUser) login(barUser);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-orange-500/5 rounded-full blur-3xl" />
      </div>

      {/* Lang switcher */}
      <div className="absolute top-4 right-4">
        <button
          onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-card border border-border text-sm text-foreground hover:bg-muted transition-colors"
        >
          <Globe size={14} />
          {lang === 'fr' ? 'FR 🇫🇷' : 'EN 🇬🇧'}
        </button>
      </div>

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-orange-500/30">
            <Beer size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-foreground">BarDepot Pro</h1>
          <p className="text-muted-foreground text-sm mt-1">{t('welcome')}</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-2xl">
          {/* Tabs */}
          <div className="flex rounded-xl bg-muted p-1 mb-6">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${mode === 'login' ? 'bg-card text-foreground shadow' : 'text-muted-foreground'}`}
            >
              {t('login')}
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${mode === 'register' ? 'bg-card text-foreground shadow' : 'text-muted-foreground'}`}
            >
              {t('register')}
            </button>
          </div>

          {mode === 'login' ? (
            <div className="space-y-4">
              <Input
                label={t('email')}
                type="email"
                placeholder="admin@bar.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                icon={<Mail size={16} />}
              />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">{t('password')}</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-input border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors pl-10 pr-10"
                    onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              {error && <p className="text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>}
              <Button variant="primary" className="w-full" size="lg" loading={loading} onClick={handleLogin}>
                {t('login')} <ChevronRight size={16} />
              </Button>
              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                <div className="relative text-center"><span className="bg-card px-3 text-xs text-muted-foreground">ou</span></div>
              </div>
              <Button variant="secondary" className="w-full" size="lg" loading={loading} onClick={handleGoogleLogin}>
                <span className="text-lg">🔵</span> {t('loginWith')}
              </Button>

              {/* Demo hints */}
              <div className="mt-4 p-3 bg-muted rounded-xl text-xs text-muted-foreground space-y-1">
                <p className="font-semibold text-foreground">🧪 Comptes de test :</p>
                <p>👑 Admin: admin@bar.com / Admin123!</p>
                <p>🍺 Bar: bar@test.com / 123456</p>
                <p>🚛 Dépôt: depot@test.com / 123456</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Input label={t('fullName')} placeholder="Jean-Pierre Moussavou" value={regName} onChange={e => setRegName(e.target.value)} icon={<User size={16} />} />
              <Input label={t('email')} type="email" placeholder="contact@bar.com" value={email} onChange={e => setEmail(e.target.value)} icon={<Mail size={16} />} />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">{t('password')}</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-input border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-colors pl-10 pr-10"
                  />
                  <button onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <Input label={t('phone')} type="tel" placeholder="074123456" value={regPhone} onChange={e => setRegPhone(e.target.value)} icon={<Phone size={16} />} />
              <Input label={t('businessName')} placeholder="Bar Le Président" value={regBusiness} onChange={e => setRegBusiness(e.target.value)} icon={<Building2 size={16} />} />
              <Input label={t('location')} placeholder="Libreville, Akanda" value={regLocation} onChange={e => setRegLocation(e.target.value)} icon={<MapPin size={16} />} />

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-foreground">{t('chooseRole')}</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['bar', 'depot'] as UserRole[]).map(r => (
                    <button
                      key={r}
                      onClick={() => setRegRole(r)}
                      className={`p-3 rounded-xl border-2 text-center transition-all ${regRole === r ? 'border-orange-500 bg-orange-500/10 text-orange-400' : 'border-border bg-muted text-muted-foreground'}`}
                    >
                      <div className="text-2xl mb-1">{r === 'bar' ? '🍺' : '🚛'}</div>
                      <div className="text-sm font-semibold">{r === 'bar' ? t('bar') : t('depot')}</div>
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs text-red-400 bg-red-500/10 px-3 py-2 rounded-lg">{error}</p>}
              <Button variant="primary" className="w-full" size="lg" loading={loading} onClick={handleRegister}>
                {t('register')} <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-4">
          🇬🇦 BarDepot Pro — Solution SaaS Gabon · © 2025
        </p>
      </div>
    </div>
  );
}
