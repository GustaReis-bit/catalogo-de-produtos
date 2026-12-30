import api from './products';
import { fetchSession } from './session';
import type { Product } from '../types';

/** Vota de 1 a 5 e devolve o produto com a média nova. */
export async function rateProduct(id: string, stars: number): Promise<Product> {
  // Visitantes também precisam do token contra pedidos forjados; sair da conta apaga o anterior.
  await fetchSession();
  const { data } = await api.put<Product>(`/products/${id}/rating`, { stars });
  return data;
}
