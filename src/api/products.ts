import axios from 'axios';
import type { Product, ProductFormData, ProductPage, ProductQuery } from '../types';

// ─── URL base da API ──────────────────────────────────────────────────────────
// Em desenvolvimento vem do .env.development; em produção segue na MockAPI até o backend ser hospedado.
const BASE_URL =
  import.meta.env.VITE_API_URL ?? 'https://69fe52738c70b15fa3ca6976.mockapi.io/api/v1';

/** Falso só no site publicado, que usa a MockAPI: ela não tem login nem recebe fotos. */
export const hasBackend = !!import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// ─── Endpoints de produtos ───────────────────────────────────────────────────

/** Buscar uma página de produtos */
export const searchProducts = async (query: ProductQuery): Promise<ProductPage> => {
  if (!hasBackend) return searchLocally(await fetchAllFromMock(), query);
  const { data } = await api.get<ProductPage>('/products', { params: query });
  return data;
};

/** Quantos produtos há em cada categoria */
export const fetchCategoryTotals = async (): Promise<Record<string, number>> => {
  if (hasBackend) return (await api.get<Record<string, number>>('/products/totals')).data;
  const totals: Record<string, number> = {};
  for (const p of await fetchAllFromMock()) totals[p.category] = (totals[p.category] ?? 0) + 1;
  return totals;
};

// shortcut: a MockAPI não filtra como o backend; remover estas duas funções junto com ela, na v1.0.
const fetchAllFromMock = async () => (await api.get<Product[]>('/products')).data;

function searchLocally(products: Product[], query: ProductQuery): ProductPage {
  const { text = '', category, minPrice = 0, maxPrice = Infinity, inStock, order = 'NEWEST', page = 0, size = 12 } = query;
  const found = products
    .filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(text.toLowerCase())
      && (!category || p.category === category)
      && p.price >= minPrice && p.price <= maxPrice
      && (!inStock || p.stock > 0))
    .sort((a, b) =>
      order === 'NEWEST' ? b.createdAt.localeCompare(a.createdAt)
        : order === 'CHEAPEST' ? a.price - b.price : b.price - a.price);
  return { items: found.slice(page * size, (page + 1) * size), total: found.length };
}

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