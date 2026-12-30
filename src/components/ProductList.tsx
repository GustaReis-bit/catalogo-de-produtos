import { useState, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EmptyShelf from './EmptyShelf';
import ProductCard from './ProductCard';
import SkeletonCard from './ui/SkeletonCard';
import { useSession } from '../hooks/useSession';
import { useReorderAnimation } from '../hooks/useReorderAnimation';
import { CATEGORIES, CATEGORY_PT } from '../types';
import type { Product } from '../types';

interface Props {
  products: Product[];
  loading: boolean;
  error: boolean;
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

  const { canEdit } = useSession();
  const hasFilters = !!(search || category);

  const gridRef = useRef<HTMLUListElement>(null);
  useReorderAnimation(gridRef, filtered);

  return (
    <section>
      <div className="mb-6 space-y-3">
        <SearchBar value={search} onChange={setSearch} />
        <CategoryFilter value={category} onChange={(c) => setParams(c ? { categoria: c } : {}, { replace: true })} />
      </div>

      {!error && (loading || products.length > 0) && (
        <p className="text-sm text-ink-300 mb-4" aria-live="polite">
          {loading ? 'Carregando produtos...' : `${filtered.length} de ${products.length} produtos`}
          {!loading && hasFilters && ' (filtrado)'}
        </p>
      )}

      {error && (
        <EmptyShelf lit={false} title="A luz caiu por aqui"
          text="Não conseguimos carregar os produtos. Confira a conexão e tente de novo.">
          <button onClick={onRetry} className="btn btn-primary">Tentar de novo</button>
        </EmptyShelf>
      )}

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (hasFilters ? (
        <EmptyShelf title="Nada nesta prateleira" text="Nenhum produto combina com a busca e a categoria escolhidas.">
          <button onClick={() => { setSearch(''); setParams({}, { replace: true }); }} className="btn btn-primary">
            Ver todos os produtos
          </button>
        </EmptyShelf>
      ) : (
        <EmptyShelf title="As prateleiras estão vazias" text={canEdit ? 'Cadastre o primeiro produto para abrir a loja.' : 'Volte em breve para ver as novidades.'}>
          {canEdit && <Link to="/new" className="btn btn-primary">Adicionar produto</Link>}
        </EmptyShelf>
      ))}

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