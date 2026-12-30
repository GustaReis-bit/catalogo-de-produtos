import axios from 'axios';
import type { Product, ProductFormData, ProductPage, ProductQuery } from '../types';

// O navegador só fala com o próprio site; o proxy do Vite e o vercel.json levam /api até o backend.
const api = axios.create({
  baseURL: '/api',
  // No plano gratuito a API dorme sem visitas; a primeira resposta inclui o tempo de ela acordar.
  timeout: 45000,
});

// ─── Endpoints de produtos ───────────────────────────────────────────────────

/** Buscar uma página de produtos */
export const searchProducts = async (query: ProductQuery): Promise<ProductPage> => {
  const { data } = await api.get<ProductPage>('/products', { params: query });
  return data;
};

/** Quantos produtos há em cada categoria */
export const fetchCategoryTotals = async (): Promise<Record<string, number>> => {
  const { data } = await api.get<Record<string, number>>('/products/totals');
  return data;
};

/** Buscar um produto pelo id */
export const fetchProductById = async (id: string): Promise<Product> => {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
};

/** Criar um novo produto */
export const createProduct = async (
  product: ProductFormData
): Promise<Product> => {
  const payload = {
    ...product,
    createdAt: new Date().toISOString(),
  };

  const { data } = await api.post<Product>('/products', payload);
  return data;
};

/** Atualizar produto existente */
export const updateProduct = async (
  id: string,
  product: ProductFormData
): Promise<Product> => {
  const { data } = await api.put<Product>(
    `/products/${id}`,
    product
  );

  return data;
};

/** Excluir um produto */
export const deleteProduct = async (
  id: string
): Promise<void> => {
  await api.delete(`/products/${id}`);
};

export default api;