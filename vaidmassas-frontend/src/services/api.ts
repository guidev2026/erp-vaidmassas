import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string; role: string }) =>
    api.post('/auth/register', data),
};

export const categoryService = {
  findAll: () => api.get('/categories'),
  findById: (id: number) => api.get(`/categories/${id}`),
  create: (data: { name: string; description: string }) =>
    api.post('/categories', data),
  update: (id: number, data: { name: string; description: string }) =>
    api.put(`/categories/${id}`, data),
  delete: (id: number) => api.delete(`/categories/${id}`),
};

export const ingredientService = {
  findAll: () => api.get('/ingredients'),
  findById: (id: number) => api.get(`/ingredients/${id}`),
  create: (data: any) => api.post('/ingredients', data),
  update: (id: number, data: any) => api.put(`/ingredients/${id}`, data),
  delete: (id: number) => api.delete(`/ingredients/${id}`),
};

export const productService = {
  findAll: () => api.get('/products'),
  findById: (id: number) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: number, data: any) => api.put(`/products/${id}`, data),
  delete: (id: number) => api.delete(`/products/${id}`),
};

export const saleService = {
  findAll: () => api.get('/sales'),
  findById: (id: number) => api.get(`/sales/${id}`),
  create: (data: any) => api.post('/sales', data),
  complete: (id: number) => api.put(`/sales/${id}/complete`),
  cancel: (id: number) => api.delete(`/sales/${id}`),
};

export default api;