import { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Package, AlertTriangle } from 'lucide-react';
import { useStore, Drink } from '../../store/useStore';
import { useT } from '../../hooks/useT';
import { Button } from '../ui/Button';
import { Input, Select } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';

const CATEGORIES = ['Bière', 'Soft', 'Eau', 'Spiritueux', 'Vin', 'Jus', 'Autre'];
const UNITS = ['bouteille', 'canette', 'litre', 'caisse', 'kg'];
const EMOJIS = ['🍺', '🥤', '💧', '🥃', '🍷', '🧃', '🍾', '🫗'];

function DrinkForm({ initial, onSave, onCancel }: {
  initial?: Partial<Drink>;
  onSave: (d: Partial<Drink>) => void;
  onCancel: () => void;
}) {
  const t = useT();
  const [form, setForm] = useState<Partial<Drink>>({
    name: '', category: 'Bière', brand: '', price: 0, costPrice: 0, stock: 0, image: '🍺', unit: 'bouteille',
    ...initial,
  });

  const upd = (k: keyof Drink, v: string | number) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="flex gap-3 flex-wrap">
        {EMOJIS.map(e => (
          <button key={e} onClick={() => upd('image', e)}
            className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${form.image === e ? 'bg-orange-500/20 border-2 border-orange-500' : 'bg-muted border-2 border-transparent'}`}>
            {e}
          </button>
        ))}
      </div>
      <Input label="Nom du produit" value={form.name || ''} onChange={e => upd('name', e.target.value)} placeholder="Régab Pression 65cl" />
      <div className="grid grid-cols-2 gap-3">
        <Select label={t('category')} value={form.category || ''} onChange={e => upd('category', e.target.value)} options={CATEGORIES.map(c => ({ value: c, label: c }))} />
        <Input label={t('brand')} value={form.brand || ''} onChange={e => upd('brand', e.target.value)} placeholder="SOBRAGA" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label={`${t('costPrice')} (FCFA)`} type="number" value={form.costPrice || ''} onChange={e => upd('costPrice', parseFloat(e.target.value))} />
        <Input label={`${t('sellingPrice')} (FCFA)`} type="number" value={form.price || ''} onChange={e => upd('price', parseFloat(e.target.value))} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label={t('stock')} type="number" value={form.stock || ''} onChange={e => upd('stock', parseInt(e.target.value))} />
        <Select label={t('unit')} value={form.unit || ''} onChange={e => upd('unit', e.target.value)} options={UNITS.map(u => ({ value: u, label: u }))} />
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onCancel}>{t('cancel')}</Button>
        <Button variant="primary" className="flex-1" onClick={() => onSave(form)}>{t('save')}</Button>
      </div>
    </div>
  );
}

export function InventoryPage() {
  const { drinks, addDrink, updateDrink, deleteDrink } = useStore();
  const t = useT();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);
  const [editDrink, setEditDrink] = useState<Drink | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const categories = ['all', ...Array.from(new Set(drinks.map(d => d.category)))];
  const filtered = drinks.filter(d =>
    (catFilter === 'all' || d.category === catFilter) &&
    (d.name.toLowerCase().includes(search.toLowerCase()) || d.brand.toLowerCase().includes(search.toLowerCase()))
  );

  const handleAdd = (form: Partial<Drink>) => {
    addDrink({ ...form, id: `d-${Date.now()}` } as Drink);
    setShowAdd(false);
  };

  const handleEdit = (form: Partial<Drink>) => {
    if (editDrink) { updateDrink(editDrink.id, form); setEditDrink(null); }
  };

  const handleDelete = (id: string) => {
    deleteDrink(id);
    setDeleteConfirm(null);
  };

  const totalStock = filtered.reduce((sum, d) => sum + d.stock, 0);
  const totalValue = filtered.reduce((sum, d) => sum + d.stock * d.costPrice, 0);
  const lowStock = filtered.filter(d => d.stock < 10);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <p className="text-lg font-black text-foreground">{filtered.length}</p>
          <p className="text-xs text-muted-foreground">Produits</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <p className="text-lg font-black text-foreground">{totalStock.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">Unités</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4 text-center">
          <p className="text-lg font-black text-orange-400">{(totalValue / 1000).toFixed(0)}k</p>
          <p className="text-xs text-muted-foreground">Valeur FCFA</p>
        </div>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2">
          <AlertTriangle size={16} className="text-red-400 shrink-0" />
          <p className="text-sm text-red-400">{lowStock.length} produit(s) en stock faible : {lowStock.map(d => d.name).join(', ')}</p>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 items-center flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            className="w-full bg-input border border-border rounded-xl pl-9 pr-4 py-2.5 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-500/50"
            placeholder={t('search')}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <Button icon={<Plus size={16} />} onClick={() => setShowAdd(true)}>{t('addProduct')}</Button>
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(cat => (
          <button key={cat} onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${catFilter === cat ? 'bg-orange-500 text-white' : 'bg-muted text-muted-foreground hover:text-foreground'}`}>
            {cat === 'all' ? t('all') : cat}
          </button>
        ))}
      </div>

      {/* Products */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-card border border-border rounded-2xl p-8 text-center text-muted-foreground">
            <Package size={32} className="mx-auto mb-2 opacity-30" />
            {t('noData')}
          </div>
        ) : (
          filtered.map(drink => {
            const profit = drink.price - drink.costPrice;
            const isLow = drink.stock < 10;
            return (
              <div key={drink.id} className="bg-card border border-border rounded-2xl p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{drink.image}</span>
                    <div>
                      <p className="font-bold text-foreground text-sm">{drink.name}</p>
                      <p className="text-xs text-muted-foreground">{drink.brand}</p>
                    </div>
                  </div>
                  <Badge variant={isLow ? 'danger' : 'success'}>
                    {drink.stock} {drink.unit}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="bg-muted rounded-lg p-2 text-center">
                    <p className="text-xs text-muted-foreground">Achat</p>
                    <p className="text-xs font-bold text-foreground">{drink.costPrice.toLocaleString()}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-2 text-center">
                    <p className="text-xs text-muted-foreground">Vente</p>
                    <p className="text-xs font-bold text-orange-400">{drink.price.toLocaleString()}</p>
                  </div>
                  <div className="bg-muted rounded-lg p-2 text-center">
                    <p className="text-xs text-muted-foreground">Bénéfice</p>
                    <p className="text-xs font-bold text-green-400">+{profit.toLocaleString()}</p>
                  </div>
                </div>

                <Badge variant="default" className="mb-3">{drink.category}</Badge>

                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1" icon={<Edit2 size={12} />} onClick={() => setEditDrink(drink)}>
                    {t('edit')}
                  </Button>
                  <Button size="sm" variant="danger" icon={<Trash2 size={12} />} onClick={() => setDeleteConfirm(drink.id)}>
                    {t('delete')}
                  </Button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title={t('addProduct')}>
        <DrinkForm onSave={handleAdd} onCancel={() => setShowAdd(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editDrink} onClose={() => setEditDrink(null)} title={t('editProduct')}>
        {editDrink && <DrinkForm initial={editDrink} onSave={handleEdit} onCancel={() => setEditDrink(null)} />}
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirmer suppression" size="sm">
        <p className="text-sm text-muted-foreground mb-4">Voulez-vous vraiment supprimer ce produit ?</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setDeleteConfirm(null)}>{t('cancel')}</Button>
          <Button variant="danger" className="flex-1" onClick={() => handleDelete(deleteConfirm!)}>{t('delete')}</Button>
        </div>
      </Modal>
    </div>
  );
}
