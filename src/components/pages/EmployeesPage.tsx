import { useState } from 'react';
import { Plus, Trash2, Users, Phone, Briefcase, CheckCircle } from 'lucide-react';
import { useStore, Employee } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { format } from 'date-fns';

const ROLES_BAR = ['Barman', 'Caissière', 'Gérant', 'Serveur', 'Vigile', 'Nettoyeur'];
const ROLES_DEPOT = ['Livreur', 'Gérant', 'Magasinier', 'Commercial', 'Caissier', 'Chauffeur'];

export function EmployeesPage() {
  const { currentUser, employees, addEmployee, deleteEmployee } = useStore();
  const t = useT();

  const [showAdd, setShowAdd] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const roles = currentUser?.role === 'depot' ? ROLES_DEPOT : ROLES_BAR;
  const myEmployees = employees.filter(e => e.entityId === currentUser?.id);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Le nom est requis';
    if (!phone.trim()) errs.phone = 'Le téléphone est requis';
    if (phone.trim() && !/^[0-9]{8,12}$/.test(phone.replace(/\s/g, ''))) errs.phone = 'Numéro invalide (8-12 chiffres)';
    if (!role) errs.role = 'Le rôle est requis';
    if (myEmployees.length >= 20) errs.general = 'Maximum 20 employés atteint';
    return errs;
  };

  const handleAdd = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    // Simulate async operation (real app: POST to backend)
    await new Promise(r => setTimeout(r, 600));

    const newEmployee: Employee = {
      id: `emp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: name.trim(),
      phone: phone.trim(),
      role,
      entityId: currentUser!.id,
      createdAt: new Date().toISOString(),
    };

    addEmployee(newEmployee);
    setLoading(false);
    setShowAdd(false);
    setShowSuccess(true);

    // Reset form
    setName('');
    setPhone('');
    setRole('');

    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleDelete = (id: string) => {
    deleteEmployee(id);
    setDeleteConfirm(null);
  };

  const handleOpenAdd = () => {
    setName('');
    setPhone('');
    setRole('');
    setErrors({});
    setShowAdd(true);
  };

  return (
    <div className="space-y-5">
      {/* Success toast */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-top">
          <CheckCircle size={18} />
          <span className="font-semibold">{t('addedSuccess')}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-foreground">{myEmployees.length} / 20 employés</h3>
          <p className="text-xs text-muted-foreground">Maximum 20 par établissement</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={handleOpenAdd} disabled={myEmployees.length >= 20}>
          {t('addEmployee')}
        </Button>
      </div>

      {/* Employee list */}
      <div className="space-y-3">
        {myEmployees.length === 0 ? (
          <div className="bg-card border border-border rounded-2xl p-10 text-center">
            <Users size={40} className="mx-auto mb-3 text-muted-foreground opacity-30" />
            <p className="text-muted-foreground font-medium">{t('noEmployees')}</p>
            <p className="text-xs text-muted-foreground mt-1">Ajoutez votre premier employé</p>
            <Button className="mt-4" icon={<Plus size={16} />} onClick={handleOpenAdd}>{t('addEmployee')}</Button>
          </div>
        ) : (
          myEmployees.map(emp => (
            <div key={emp.id} className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4">
              <div className="w-11 h-11 bg-orange-500/20 border border-orange-500/30 rounded-full flex items-center justify-center text-orange-400 font-black text-lg shrink-0">
                {emp.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground">{emp.name}</p>
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Briefcase size={12} />
                    {emp.role}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone size={12} />
                    {emp.phone}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground/60 mt-0.5">
                  Ajouté le {format(new Date(emp.createdAt), 'dd/MM/yyyy')}
                </p>
              </div>
              <Button
                size="sm"
                variant="danger"
                icon={<Trash2 size={14} />}
                onClick={() => setDeleteConfirm(emp.id)}
              />
            </div>
          ))
        )}
      </div>

      {/* Add modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title={t('addEmployee')} size="sm">
        <div className="space-y-4">
          {errors.general && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400">
              {errors.general}
            </div>
          )}

          <Input
            label="Nom complet *"
            value={name}
            onChange={e => { setName(e.target.value); setErrors(p => ({ ...p, name: '' })); }}
            placeholder="Jean-Pierre Moussavou"
            error={errors.name}
          />

          <Input
            label="Téléphone *"
            type="tel"
            value={phone}
            onChange={e => { setPhone(e.target.value); setErrors(p => ({ ...p, phone: '' })); }}
            placeholder="074123456"
            icon={<Phone size={16} />}
            error={errors.phone}
          />

          <Select
            label="Rôle *"
            value={role}
            onChange={e => { setRole(e.target.value); setErrors(p => ({ ...p, role: '' })); }}
            options={[{ value: '', label: '-- Choisir un rôle --' }, ...roles.map(r => ({ value: r, label: r }))]}
            error={errors.role}
          />

          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setShowAdd(false)}>
              {t('cancel')}
            </Button>
            <Button variant="primary" className="flex-1" loading={loading} onClick={handleAdd}>
              <Plus size={16} /> {t('addEmployee')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Supprimer employé" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Êtes-vous sûr de vouloir supprimer cet employé ? Cette action est irréversible.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setDeleteConfirm(null)}>{t('cancel')}</Button>
            <Button variant="danger" className="flex-1" onClick={() => handleDelete(deleteConfirm!)}>Supprimer</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
