import { useState, useEffect } from 'react';
import { ingredientService } from '../services/api';
import CrudTable from '../components/CrudTable';
import Modal from '../components/Modal';

export default function Ingredients() {
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [stockQuantity, setStockQuantity] = useState(0);
  const [minStockLevel, setMinStockLevel] = useState(0);
  const [costPerUnit, setCostPerUnit] = useState(0);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await ingredientService.findAll();
      setIngredients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setName('');
    setUnit('kg');
    setStockQuantity(0);
    setMinStockLevel(0);
    setCostPerUnit(0);
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setName(item.name);
    setUnit(item.unit);
    setStockQuantity(item.stockQuantity);
    setMinStockLevel(item.minStockLevel);
    setCostPerUnit(item.costPerUnit);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { name, unit, stockQuantity, minStockLevel, costPerUnit };
      if (editing) {
        await ingredientService.update(editing.id, data);
      } else {
        await ingredientService.create(data);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: any) => {
    if (!confirm(`Excluir ingrediente "${item.name}"?`)) return;
    try {
      await ingredientService.delete(item.id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Nome' },
    { key: 'unit', label: 'Unidade' },
    {
      key: 'stockQuantity',
      label: 'Estoque',
      render: (value: number, item: any) => (
        <span className={`font-medium ${value <= item.minStockLevel ? 'text-red-600' : 'text-green-600'}`}>
          {value} {item.unit}
        </span>
      ),
    },
    {
      key: 'costPerUnit',
      label: 'Custo',
      render: (value: number) => (
        <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)}</span>
      ),
    },
  ];

  return (
    <>
      <CrudTable
        title="Ingredientes"
        subtitle="Gerencie os ingredientes e controle de estoque"
        icon="🥘"
        columns={columns}
        data={ingredients}
        loading={loading}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        searchPlaceholder="Buscar ingrediente..."
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Ingrediente' : 'Novo Ingrediente'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-dark-500 mb-1">Nome</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-500 mb-1">Unidade</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
              >
                <option value="kg">kg</option>
                <option value="g">g</option>
                <option value="L">L</option>
                <option value="mL">mL</option>
                <option value="un">un</option>
                <option value="cx">cx</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-500 mb-1">Estoque Atual</label>
              <input
                type="number"
                step="0.01"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-dark-500 mb-1">Estoque Mínimo</label>
              <input
                type="number"
                step="0.01"
                value={minStockLevel}
                onChange={(e) => setMinStockLevel(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-dark-500 mb-1">Custo por Unidade</label>
              <input
                type="number"
                step="0.01"
                value={costPerUnit}
                onChange={(e) => setCostPerUnit(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                required
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 py-2.5 rounded-lg border border-dark-200 text-dark-600 font-medium hover:bg-dark-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-medium hover:opacity-90 transition-all disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}