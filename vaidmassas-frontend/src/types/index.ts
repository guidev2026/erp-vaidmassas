export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'ADMIN' | 'OPERATOR';
}

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
}

export interface Category {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export interface CategoryRequest {
  name: string;
  description: string;
}

export interface Ingredient {
  id: number;
  name: string;
  description: string;
  unit: string;
  stockQuantity: number;
  minStockLevel: number;
}

export interface IngredientRequest {
  name: string;
  description: string;
  unit: string;
  stockQuantity: number;
  minStockLevel: number;
}

export interface ProductIngredient {
  id: number;
  ingredient: Ingredient;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: Category;
  ingredients: ProductIngredient[];
  imageUrl: string;
  active: boolean;
}

export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  categoryId: number;
  ingredients: { ingredientId: number; quantity: number }[];
  imageUrl: string;
}

export interface SaleItem {
  id: number;
  product: Product;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: number;
  items: SaleItem[];
  totalAmount: number;
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export interface SaleRequest {
  items: { productId: number; quantity: number }[];
}