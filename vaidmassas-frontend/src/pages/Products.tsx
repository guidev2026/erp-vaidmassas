import { useState, useEffect } from 'react';
import { productService, categoryService, ingredientService } from '../services/api';
import CrudTable from '../components/CrudTable';
import Modal from '../components/Modal';

export default function Products() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [categoryId, setCategoryId] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState<{ ingredientId: number; quantity: number }[]>([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [pRes, cRes, iRes] = await Promise.all([
        productService.findAll(),
        categoryService.findAll(),
        ingredientService.findAll(),
      ]);
      setProducts(pRes.data);
      setCategories(cRes.data);
      setIngredients(iRes.data);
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
    setDescription('');
    setPrice(0);
    setCategoryId('');
    setSelectedIngredients([]);
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setName(item.name);
    setDescription(item.description || '');
    setPrice(item.price);
    setCategoryId(String(item.category?.id || ''));
    setSelectedIngredients(
      (item.ingredients || []).map((pi: any) => ({
        ingredientId: pi.ingredient?.id || pi.id,
        quantity: pi.quantity,
      }))
    );
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = { name, description, price, categoryId: Number(categoryId), ingredients: selectedIngredients };
      if (editing) {
        await productService.update(editing.id, data);
      } else {
        await productService.create(data);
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
    if (!confirm(`Excluir produto "${item.name}"?`)) return;
    try {
      await productService.delete(item.id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const addIngredient = () => {
    if (!selectedIngredients.find((si) => si.ingredientId === 0)) {
      setSelectedIngredients([...selectedIngredients, { ingredientId: 0, quantity: 0 }]);
    }
  };

  const updateIngredient = (index: number, field: string, value: number) => {
    const updated = [...selectedIngredients];
    (updated[index] as any)[field] = value;
    setSelectedIngredients(updated);
  };

  const removeIngredient = (index: number) => {
    setSelectedIngredients(selectedIngredients.filter((_, i) => i !== index));
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Nome' },
    {
      key: 'category',
      label: 'Categoria',
      render: (value: any) => value?.name || '-',
    },
    {
      key: 'price',
      label: 'Preço',
      render: (value: number) => (
        <span className="font-medium">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)}</span>
      ),
    },
    {
      key: 'ingredients',
      label: 'Ingredientes',
      render: (value: any[]) => value?.length || 0,
    },
  ];

  return (
    <>
      <CrudTable
        title="Produtos"
        subtitle="Gerencie o cardápio de massas"
        icon="🍝"
        columns={columns}
        data={products}
        loading={loading}
        onAdd={openAdd}
        onEdit={openEdit}
        onDelete={handleDelete}
        searchPlaceholder="Buscar produto..."
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar Produto' : 'Novo Produto'} size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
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
            <div>
              <label className="block text-sm font-medium text-dark-500 mb-1">Preço</label>
              <input
                type="number"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-500 mb-1">Categoria</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all"
              required
            >
              <option value="">Selecione...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-500 mb-1">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none"
              rows={2}
            />
          </div>

          {/* Ingredients Section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-dark-500">Ingredientes</label>
              <button
                type="button"
                onClick={addIngredient}
                className="text-xs px-3 py-1.5 rounded-lg bg-primary-50 text-primary-600 font-medium hover:bg-primary-100 transition-colors"
              >
                + Adicionar
              </button>
            </div>
            <div className="space-y-2">
              {selectedIngredients.length === 0 ? (
                <p className="text-sm text-dark-400">Nenhum ingrediente adicionado</p>
              ) : (
                selectedIngredients.map((si, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={si.ingredientId}
                      onChange={(e) => updateIngredient(idx, 'ingredientId', Number(e.target.value))}
                      className="flex-1 px-3 py-2 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm"
                    >
                      <option value={0}>Selecione...</option>
                      {ingredients.map((ing) => (
                        <option key={ing.id} value={ing.id}>{ing.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      value={si.quantity}
                      onChange={(e) => updateIngredient(idx, 'quantity', Number(e.target.value))}
                      placeholder="Qtd"
                      className="w-24 px-3 py-2 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      className="p-2 rounded-lg hover:bg-red-50 text-dark-400 hover:text-red-500 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))
              )}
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