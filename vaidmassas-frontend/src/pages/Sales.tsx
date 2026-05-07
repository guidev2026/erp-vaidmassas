import { useState, useEffect } from 'react';
import { saleService, productService } from '../services/api';
import Modal from '../components/Modal';

export default function Sales() {
  const [sales, setSales] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedSale, setSelectedSale] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [items, setItems] = useState<{ productId: number; quantity: number }[]>([]);

  const load = async () => {
    try {
      const [sRes, pRes] = await Promise.all([
        saleService.findAll(),
        productService.findAll(),
      ]);
      setSales(sRes.data);
      setProducts(pRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setItems([{ productId: 0, quantity: 1 }]);
    setModalOpen(true);
  };

  const addItem = () => {
    setItems([...items, { productId: 0, quantity: 1 }]);
  };

  const updateItem = (index: number, field: string, value: number) => {
    const updated = [...items];
    (updated[index] as any)[field] = value;
    setItems(updated);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const getProductPrice = (productId: number) => {
    const product = products.find((p) => p.id === productId);
    return product?.price || 0;
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + getProductPrice(item.productId) * item.quantity, 0);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saleService.create({ items });
      setModalOpen(false);
      load();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sale: any) => {
    if (!confirm(`Excluir venda #${sale.id}?`)) return;
    try {
      await saleService.cancel(sale.id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const handleComplete = async (sale: any) => {
    if (!confirm(`Confirmar conclusão da venda #${sale.id}?`)) return;
    try {
      await saleService.complete(sale.id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (sale: any) => {
    if (!confirm(`Cancelar venda #${sale.id}?`)) return;
    try {
      await saleService.cancel(sale.id);
      load();
    } catch (err) {
      console.error(err);
    }
  };

  const viewSale = (sale: any) => {
    setSelectedSale(sale);
    setViewModalOpen(true);
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-700',
      COMPLETED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700',
    };
    const labels: Record<string, string> = {
      PENDING: 'Pendente',
      COMPLETED: 'Concluída',
      CANCELLED: 'Cancelada',
    };
    return (
      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${styles[status] || 'bg-dark-100 text-dark-500'}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">💰</span>
            <h1 className="text-2xl font-bold text-dark-700">Vendas</h1>
          </div>
          <p className="text-dark-400 mt-1">Gerencie as vendas do estabelecimento</p>
        </div>
        <button
          onClick={openAdd}
          className="px-4 py-2.5 bg-gradient-to-r from-primary-500 to-secondary-500 text-white rounded-lg font-medium hover:opacity-90 transition-all shadow-lg shadow-primary-500/25 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Nova Venda
        </button>
      </div>

      {/* Sales List */}
      <div className="bg-white rounded-xl shadow-sm border border-dark-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-dark-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase">ID</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase">Data</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase">Itens</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase">Total</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-dark-400 uppercase">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-100">
              {sales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-dark-400">
                    Nenhuma venda registrada
                  </td>
                </tr>
              ) : (
                sales.map((sale: any) => (
                  <tr key={sale.id} className="hover:bg-dark-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-dark-600">#{sale.id}</td>
                    <td className="px-4 py-3 text-sm text-dark-500">
                      {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-sm text-dark-600">{sale.items?.length || 0}</td>
                    <td className="px-4 py-3 text-sm font-medium text-dark-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sale.totalAmount || 0)}
                    </td>
                    <td className="px-4 py-3">{getStatusBadge(sale.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => viewSale(sale)}
                          className="p-2 rounded-lg hover:bg-dark-100 transition-colors text-dark-400 hover:text-primary-500"
                          title="Visualizar"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        {sale.status === 'PENDING' && (
                          <>
                            <button
                              onClick={() => handleComplete(sale)}
                              className="p-2 rounded-lg hover:bg-green-50 transition-colors text-dark-400 hover:text-green-600"
                              title="Concluir"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleCancel(sale)}
                              className="p-2 rounded-lg hover:bg-red-50 transition-colors text-dark-400 hover:text-red-500"
                              title="Cancelar"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleDelete(sale)}
                          className="p-2 rounded-lg hover:bg-red-50 transition-colors text-dark-400 hover:text-red-500"
                          title="Excluir"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Sale Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Nova Venda" size="lg">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-dark-500">Itens da Venda</label>
              <button
                type="button"
                onClick={addItem}
                className="text-xs px-3 py-1.5 rounded-lg bg-primary-50 text-primary-600 font-medium hover:bg-primary-100 transition-colors"
              >
                + Adicionar Item
              </button>
            </div>
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-3 rounded-lg bg-dark-50">
                  <select
                    value={item.productId}
                    onChange={(e) => updateItem(idx, 'productId', Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm bg-white"
                    required
                  >
                    <option value={0}>Selecione um produto...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(p.price)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))}
                    className="w-20 px-3 py-2 rounded-lg border border-dark-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none text-sm text-center"
                    required
                  />
                  <div className="text-sm font-medium text-dark-600 w-24 text-right">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(getProductPrice(item.productId) * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-2 rounded-lg hover:bg-red-50 text-dark-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="flex justify-end">
            <div className="text-right">
              <p className="text-sm text-dark-400">Total</p>
              <p className="text-2xl font-bold text-dark-700">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(calculateTotal())}
              </p>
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
              disabled={saving || items.some((i) => !i.productId)}
              className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-medium hover:opacity-90 transition-all disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Finalizar Venda'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Sale Modal */}
      <Modal isOpen={viewModalOpen} onClose={() => setViewModalOpen(false)} title={`Venda #${selectedSale?.id}`}>
        {selectedSale && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-400">Data</p>
                <p className="font-medium text-dark-600">
                  {new Date(selectedSale.createdAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
              {getStatusBadge(selectedSale.status)}
            </div>

            <div className="border-t border-dark-100 pt-4">
              <p className="text-sm font-medium text-dark-500 mb-3">Itens</p>
              <div className="space-y-2">
                {(selectedSale.items || []).map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-dark-50">
                    <div>
                      <p className="text-sm font-medium text-dark-600">
                        {item.product?.name || item.productName || `Produto #${item.productId}`}
                      </p>
                      <p className="text-xs text-dark-400">Qtd: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-medium text-dark-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.subtotal || item.unitPrice * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-dark-100 pt-4 flex justify-end">
              <div className="text-right">
                <p className="text-sm text-dark-400">Total</p>
                <p className="text-xl font-bold text-dark-700">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(selectedSale.totalAmount || 0)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}