import { useState, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProductCard from './ProductCard';
import SkeletonCard from './ui/SkeletonCard';
import { useReorderAnimation } from '../hooks/useReorderAnimation';
import { CATEGORIES, CATEGORY_PT } from '../types';
import type { Product } from '../types';

interface Props {
  products: Product[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative flex-1 min-w-0">
      <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-950 pointer-events-none"
        fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        placeholder="Buscar produtos…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field pl-11 pr-12"
        aria-label="Buscar produtos"
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="Limpar busca"
          className="absolute right-1 top-1/2 -translate-y-1/2 p-3 text-ink-950 hover:text-black">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}

function CategoryFilter({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          onClick={() => onChange(cat === 'All' ? '' : cat)}
          aria-pressed={(value || 'All') === cat}
          className={`px-4 min-h-[44px] rounded-[3px] font-medium transition-colors duration-150 ${
            (value === '' && cat === 'All') || value === cat
              ? 'bg-amber-500 text-ink-950'
              : 'bg-ink-900/60 text-ink-200 hover:bg-ink-800 hover:text-cream'
          }`}
        >
          {CATEGORY_PT[cat] ?? cat}
        </button>
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="w-12 h-12 rounded-full bg-red-950 flex items-center justify-center mb-4">
        <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="font-display font-bold text-3xl text-cream mb-1">Algo deu errado</h3>
      <p className="text-ink-300 text-sm mb-4 max-w-sm">{message}</p>
      <button onClick={onRetry}
        className="btn btn-primary">
        Tentar novamente
      </button>
    </div>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-ink-900 flex items-center justify-center mb-4">
        <svg className="w-7 h-7 text-ink-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
        </svg>
      </div>
      <h3 className="font-display font-bold text-3xl text-cream mb-1">
        {hasFilters ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
      </h3>
      <p className="text-ink-300 text-sm">
        {hasFilters ? 'Tente ajustar sua busca ou filtros.' : 'Adicione o primeiro produto para começar.'}
      </p>
    </div>
  );
}

export default function ProductList({ products, loading, error, onRetry }: Props) {
  const [search, setSearch] = useState('');
  // A categoria fica no endereço para poder ser compartilhada e aberta pela página inicial.
  const [params, setParams] = useSearchParams();
  const category = params.get('categoria') ?? '';

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !category || p.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const hasFilters = !!(search || category);

  const gridRef = useRef<HTMLUListElement>(null);
  useReorderAnimation(gridRef, filtered);

  return (
    <section>
      <div className="mb-6 space-y-3">
        <SearchBar value={search} onChange={setSearch} />
        <CategoryFilter value={category} onChange={(c) => setParams(c ? { categoria: c } : {}, { replace: true })} />
      </div>

      {!loading && !error && products.length > 0 && (
        <p className="text-sm text-ink-300 mb-4" aria-live="polite">
          {filtered.length} de {products.length} produtos
          {hasFilters && ' (filtrado)'}
        </p>
      )}

      {error && <ErrorState message={error} onRetry={onRetry} />}

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && <EmptyState hasFilters={hasFilters} />}

      {!loading && !error && filtered.length > 0 && (
        <ul ref={gridRef} className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((product) => (
            <li key={product.id} data-id={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}