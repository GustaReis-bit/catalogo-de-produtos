import { useState, useEffect } from 'react';
import { fetchProducts, fetchProductById } from '../api/products';
import type { Product, LoadingState } from '../types';

// ─── Hook de produtos ─────────────────────────────────────────────────────────

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<LoadingState>('loading');
  const [error, setError] = useState<string | null>(null);

  const [attempt, setAttempt] = useState(0);

  // Carrega a lista ao abrir a página e a cada nova tentativa.
  useEffect(() => {
    let cancelled = false;

    fetchProducts()
      .then((data) => {
        if (cancelled) return;
        setProducts(data);
        setStatus('success');
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load products');
        setStatus('error');
      });

    return () => { cancelled = true; };
  }, [attempt]);

  const refetch = () => {
    setStatus('loading');
    setError(null);
    setAttempt((n) => n + 1);
  };

  return { products, status, error, refetch };
}

// ─── Hook de produto único ────────────────────────────────────────────────────

export function useProduct(id: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [status, setStatus] = useState<LoadingState>('idle');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    const load = async () => {
      setStatus('loading');
      setError(null);
      try {
        const data = await fetchProductById(id);
        if (!cancelled) {
          setProduct(data);
          setStatus('success');
        }
      } catch (err: unknown) {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load product';
          setError(message);
          setStatus('error');
        }
      }
    };

    load();
    return () => { cancelled = true; };
  }, [id]);

  return { product, status, error };
}
