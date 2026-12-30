import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchCategoryTotals } from '../api/products';
import CategoryArt from '../components/CategoryArt';
import Storefront from '../components/Storefront';
import { useProducts } from '../hooks/useProducts';
import { useSession } from '../hooks/useSession';
import { CATEGORIES, CATEGORY_PT, categoryPath } from '../types';

export default function HomePage() {
  const { products, status } = useProducts({ inStock: true, size: 8 });
  const [totals, setTotals] = useState<Record<string, number>>({});
  const { canEdit } = useSession();

  useEffect(() => {
    // Sem os totais, a lista de corredores continua útil: não vale mostrar erro.
    fetchCategoryTotals().then(setTotals).catch(() => {});
  }, []);

  const countLabel = (category: string) => {
    const n = totals[category];
    return !n ? '' : n === 1 ? '1 produto' : `${n} produtos`;
  };

  return (
    <main>
      <Storefront newest={products} loading={status === 'loading'} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24" aria-labelledby="categorias">
        <h2 id="categorias" className="page-title mb-8">Escolha um corredor</h2>
        <ul className="border-t-2 border-ink-800">
          {CATEGORIES.filter((c) => c !== 'All').map((c) => (
            <li key={c} className="aisle border-b-2 border-ink-800">
              <Link to={categoryPath(c)} className="aisle-link group">
                <span className="font-display font-extrabold leading-none text-[clamp(2.5rem,7vw,6rem)]">
                  {CATEGORY_PT[c]}
                </span>
                <span className="ml-auto hidden sm:block font-medium">{countLabel(c)}</span>
                <CategoryArt category={c} className="aisle-art" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {canEdit && <section className="bg-amber-500 text-ink-950 -mb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex flex-wrap items-center justify-between gap-8">
          <h2 className="page-title !text-ink-950 max-w-[14ch]">Ainda cabe mais um na prateleira</h2>
          <Link to="/new" className="btn bg-ink-950 text-cream hover:bg-ink-800 text-lg">Adicionar produto</Link>
        </div>
      </section>}
    </main>
  );
}
