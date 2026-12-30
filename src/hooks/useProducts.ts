import { useState, useEffect } from 'react';
import { searchProducts, fetchProductById } from '../api/products';
import type { Product, ProductPage, ProductQuery, LoadingState } from '../types';

// ─── Hook de busca de produtos ────────────────────────────────────────────────

const EMPTY: ProductPage = { items: [], total: 0 };

/** Ao mudar a busca, mantém o resultado anterior (com `updating`) até o novo chegar. */
export function useProducts(query: ProductQuery) {
  // Texto em vez de objeto: o efeito só roda quando a busca muda de verdade.
  const key = JSON.stringify(query);
  const [result, setResult] = useState<{ key: string; page: ProductPage; failed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // Uma resposta atrasada não pode passar por cima de uma busca mais nova.
    let cancelled = false;

    searchProducts(JSON.parse(key))
      .then((page) => { if (!cancelled) setResult({ key, page, failed: false }); })
      .catch(() => { if (!cancelled) setResult({ key, page: EMPTY, failed: true }); });

    return () => { cancelled = true; };
  }, [key, attempt]);

  const refetch = () => {
    setResult(null);
    setAttempt((n) => n + 1);
  };

  const status: LoadingState = !result ? 'loading' : result.failed ? 'error' : 'success';
  const { items, total } = result?.page ?? EMPTY;

  return { products: items, total, status, updating: !!result && result.key !== key, refetch };
}

// ─── Hook de produto único ────────────────────────────────────────────────────

/** Com `initial` (vindo do cartão clicado), mostra na hora e atualiza por trás. */
export function useProduct(id: string, initial?: Product) {
  const [product, setProduct] = useState<Product | null>(initial ?? null);
  const [status, setStatus] = useState<LoadingState>(initial ? 'success' : 'loading');

  useEffect(() => {
    let cancelled = false;

    fetchProductById(id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setStatus('success');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });

    return () => { cancelled = true; };
  }, [id]);

  return { product, status };
}
