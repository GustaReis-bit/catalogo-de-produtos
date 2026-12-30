import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import EmptyShelf from './EmptyShelf';
import Pagination from './Pagination';
import ProductCard from './ProductCard';
import DebouncedInput from './ui/DebouncedInput';
import SkeletonCard from './ui/SkeletonCard';
import { useProducts } from '../hooks/useProducts';
import { useSession } from '../hooks/useSession';
import { useReorderAnimation } from '../hooks/useReorderAnimation';
import { CATEGORIES, CATEGORY_PT } from '../types';

const PAGE_SIZE = 12;

const ORDERS = [
  { value: '', label: 'Mais novos', order: 'NEWEST' },
  { value: 'menor-preco', label: 'Menor preço', order: 'CHEAPEST' },
  { value: 'maior-preco', label: 'Maior preço', order: 'PRICIEST' },
] as const;

/** O endereço pode ser editado à mão: ignora o que não for um preço aceito pela API. */
function parsePrice(value: string) {
  const price = Number(Number(value).toFixed(2));
  return value && price >= 0 && price < 1e8 ? price : undefined;
}

function SearchBar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="relative flex-1 min-w-0">
      <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-950 pointer-events-none"
        fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <DebouncedInput
        type="text"
        maxLength={100}
        placeholder="Buscar produtos…"
        value={value}
        onCommit={onChange}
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

export default function ProductList() {
  // Busca, filtros e página ficam no endereço: dá para compartilhar, recarregar e voltar.
  const [params, setParams] = useSearchParams();
  const text = params.get('busca') ?? '';
  const category = params.get('categoria') ?? '';
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const sorting = ORDERS.find((o) => o.value === params.get('ordem')) ?? ORDERS[0];
  const page = Math.max(1, Math.min(1e6, Math.trunc(Number(params.get('pagina'))) || 1));

  const { products, total, status, updating, refetch } = useProducts({
    text: text.slice(0, 100),
    category,
    minPrice: parsePrice(min),
    maxPrice: parsePrice(max),
    order: sorting.order,
    page: page - 1,
    size: PAGE_SIZE,
  });
  const loading = status === 'loading';
  const error = status === 'error';

  const setParam = (name: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    // Um filtro novo começa da primeira página.
    if (name !== 'pagina') next.delete('pagina');
    // Só a troca de página entra no histórico e sobe a tela; filtrar, não.
    setParams(next, { replace: name !== 'pagina' });
  };

  const { canEdit } = useSession();
  const hasFilters = !!(text || category || min || max || page > 1);

  const gridRef = useRef<HTMLUListElement>(null);
  useReorderAnimation(gridRef, products);

  return (
    <section>
      <div className="mb-6 space-y-3">
        <SearchBar value={text} onChange={(v) => setParam('busca', v)} />
        <CategoryFilter value={category} onChange={(c) => setParam('categoria', c)} />
        <div className="flex flex-wrap items-end gap-3">
          <label className="w-32 text-ink-200 font-medium">
            Preço de
            <DebouncedInput type="number" min={0} placeholder="0" className="field mt-1" value={min} onCommit={(v) => setParam('min', v)} />
          </label>
          <label className="w-32 text-ink-200 font-medium">
            até
            <DebouncedInput type="number" min={0} placeholder="Sem limite" className="field mt-1" value={max} onCommit={(v) => setParam('max', v)} />
          </label>
          <label className="w-44 sm:ml-auto text-ink-200 font-medium">
            Ordenar por
            <select className="field mt-1" value={sorting.value} onChange={(e) => setParam('ordem', e.target.value)}>
              {ORDERS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </div>

      {!error && (loading || total > 0) && (
        <p className="text-sm text-ink-300 mb-4" aria-live="polite">
          {loading ? 'Carregando produtos...' : total === 1 ? '1 produto' : `${total} produtos`}
        </p>
      )}

      {error && (
        <EmptyShelf lit={false} title="A luz caiu por aqui"
          text="Não conseguimos carregar os produtos. Confira a conexão e tente de novo.">
          <button onClick={refetch} className="btn btn-primary">Tentar de novo</button>
        </EmptyShelf>
      )}

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && !error && products.length === 0 && (hasFilters ? (
        <EmptyShelf title="Nada nesta prateleira" text="Nenhum produto combina com a busca e os filtros escolhidos.">
          <button onClick={() => setParams({}, { replace: true })} className="btn btn-primary">
            Ver todos os produtos
          </button>
        </EmptyShelf>
      ) : (
        <EmptyShelf title="As prateleiras estão vazias" text={canEdit ? 'Cadastre o primeiro produto para abrir a loja.' : 'Volte em breve para ver as novidades.'}>
          {canEdit && <Link to="/new" className="btn btn-primary">Adicionar produto</Link>}
        </EmptyShelf>
      ))}

      {!loading && !error && products.length > 0 && (
        <ul ref={gridRef} aria-busy={updating}
          className={`relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 transition-opacity ${updating ? 'opacity-60' : ''}`}>
          {products.map((product) => (
            <li key={product.id} data-id={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      )}

      {status === 'success' && (
        <Pagination page={page} pageCount={Math.ceil(total / PAGE_SIZE)} onChange={(p) => setParam('pagina', String(p))} />
      )}
    </section>
  );
}