// ─── Tipos de produto ─────────────────────────────────────────────────────────

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
  /** Média dos votos; nula enquanto ninguém votou */
  rating: number | null;
  ratingCount: number;
  createdAt: string;
}

export type ProductFormData = Omit<Product, 'id' | 'createdAt' | 'rating' | 'ratingCount'>;

// ─── Busca de produtos ────────────────────────────────────────────────────────

/** Tudo é opcional: o que falta não filtra. Mesmos nomes dos parâmetros da API. */
export interface ProductQuery {
  text?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  order?: 'NEWEST' | 'CHEAPEST' | 'PRICIEST';
  /** Começa em 0 */
  page?: number;
  size?: number;
}

export interface ProductPage {
  items: Product[];
  /** Total encontrado, somando todas as páginas */
  total: number;
}

// ─── Tipos de resposta da API ─────────────────────────────────────────────────

export interface ApiError {
  message: string;
  status?: number;
}

// ─── Tipos de estado de UI ───────────────────────────────────────────────────

export type LoadingState = 'loading' | 'success' | 'error';

// ─── Constantes ───────────────────────────────────────────────────────────────
export const CATEGORIES = [
  'All',
  'Electronics',
  'Clothing',
  'Books',
  'Home & Garden',
  'Sports',
  'Beauty',
  'Toys',
  'Food',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_PT: Record<string, string> = {
  All: 'Todos',
  Electronics: 'Eletrônicos',
  Clothing: 'Roupas',
  Books: 'Livros',
  'Home & Garden': 'Casa & Jardim',
  Sports: 'Esportes',
  Beauty: 'Beleza',
  Toys: 'Brinquedos',
  Food: 'Alimentos',
};

/** Endereço do catálogo já filtrado por uma categoria */
export const categoryPath = (category: string) =>
  `/catalogo?categoria=${encodeURIComponent(category)}`;
