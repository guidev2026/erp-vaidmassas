import { useState, useEffect } from 'react';
import { categoryService, ingredientService, productService, saleService } from '../services/api';

interface DashboardData {
  categoriesCount: number;
  ingredientsCount: number;
  productsCount: number;
  salesCount: number;
  totalRevenue: number;
  recentSales: any[];
  lowStockIngredients: any[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData>({
    categoriesCount: 0,
    ingredientsCount: 0,
    productsCount: 0,
    salesCount: 0,
    totalRevenue: 0,
    recentSales: [],
    lowStockIngredients: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [categories, ingredients, products, sales] = await Promise.all([
        categoryService.findAll(),
        ingredientService.findAll(),
        productService.findAll(),
        saleService.findAll(),
      ]);

      const completedSales = sales.data.filter((s: any) => s.status === 'COMPLETED');
      const totalRevenue = completedSales.reduce((sum: number, s: any) => sum + s.totalAmount, 0);
      const lowStock = ingredients.data.filter((i: any) => i.stockQuantity <= i.minStockLevel);
      const recentSales = sales.data.slice(0, 5);

      setData({
        categoriesCount: categories.data.length,
        ingredientsCount: ingredients.data.length,
        productsCount: products.data.length,
        salesCount: sales.data.length,
        totalRevenue,
        recentSales,
        lowStockIngredients: lowStock,
      });
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const statsCards = [
    { label: 'Categorias', value: data.categoriesCount, icon: '📁', color: 'from-blue-500 to-blue-600' },
    { label: 'Ingredientes', value: data.ingredientsCount, icon: '🥘', color: 'from-green-500 to-green-600' },
    { label: 'Produtos', value: data.productsCount, icon: '🍝', color: 'from-primary-500 to-primary-600' },
    { label: 'Vendas Realizadas', value: data.salesCount, icon: '💰', color: 'from-secondary-500 to-secondary-600' },
  ];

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
      <div>
        <h1 className="text-2xl font-bold text-dark-700">Dashboard</h1>
        <p className="text-dark-400 mt-1">Visão geral do sistema</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl p-6 shadow-sm border border-dark-100 card-hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-dark-400">{card.label}</p>
                <p className="text-2xl font-bold text-dark-700 mt-1">{card.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-xl`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Card */}
      <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/80 text-sm">Receita Total</p>
            <p className="text-3xl font-bold mt-1">
              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.totalRevenue)}
            </p>
          </div>
          <div className="text-4xl">💰</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Sales */}
        <div className="bg-white rounded-xl shadow-sm border border-dark-100 p-6">
          <h2 className="text-lg font-bold text-dark-700 mb-4">Últimas Vendas</h2>
          <div className="space-y-3">
            {data.recentSales.length === 0 ? (
              <p className="text-dark-400 text-sm">Nenhuma venda registrada</p>
            ) : (
              data.recentSales.map((sale: any) => (
                <div
                  key={sale.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-dark-50"
                >
                  <div>
                    <p className="text-sm font-medium text-dark-600">Venda #{sale.id}</p>
                    <p className="text-xs text-dark-400">
                      {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-dark-600">
                      {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(sale.totalAmount)}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      sale.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                      sale.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {sale.status === 'COMPLETED' ? 'Concluída' :
                       sale.status === 'CANCELLED' ? 'Cancelada' : 'Pendente'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Ingredients */}
        <div className="bg-white rounded-xl shadow-sm border border-dark-100 p-6">
          <h2 className="text-lg font-bold text-dark-700 mb-4">Estoque Baixo</h2>
          <div className="space-y-3">
            {data.lowStockIngredients.length === 0 ? (
              <p className="text-dark-400 text-sm">Todos os ingredientes estão em nível adequado</p>
            ) : (
              data.lowStockIngredients.map((ingredient: any) => (
                <div
                  key={ingredient.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100"
                >
                  <div>
                    <p className="text-sm font-medium text-dark-600">{ingredient.name}</p>
                    <p className="text-xs text-dark-400">{ingredient.unit}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">{ingredient.stockQuantity}</p>
                    <p className="text-xs text-red-500">Mín: {ingredient.minStockLevel}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}