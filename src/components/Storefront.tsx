import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import CategoryArt from './CategoryArt';
import { CATEGORIES, CATEGORY_PT, categoryPath } from '../types';
import type { Product } from '../types';

const SHELF_SPOTS = 8;
const MAX_WAIT_MS = 3000;

// A porta só sobe na primeira visita; voltar à página inicial não repete a animação.
let shopOpened = false;

interface ShelfItemProps {
  to: string;
  label: string;
  price?: number;
  image?: string;
  category: string;
  index: number;
}

function ShelfItem({ to, label, price, image, category, index }: ShelfItemProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const priceLabel =
    price === undefined ? '' : Number(price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <Link to={to} aria-label={priceLabel ? `${label}, ${priceLabel}` : label}
      className="shelf-item" style={{ '--i': index } as CSSProperties}>
      {image && !imageFailed ? (
        <img src={image} alt="" onError={() => setImageFailed(true)}
          className="shelf-object object-cover rounded-t-[3px]" />
      ) : (
        <CategoryArt category={category} className="shelf-object" />
      )}
      <span className="shelf-tag">
        {/* No celular só cabe o preço */}
        <span className={priceLabel ? 'hidden sm:line-clamp-2' : 'block'}>{label}</span>
        {priceLabel}
      </span>
    </Link>
  );
}

interface Props {
  products: Product[];
  loading: boolean;
}

export default function Storefront({ products, loading }: Props) {
  const [firstVisit] = useState(!shopOpened);
  const [timedOut, setTimedOut] = useState(false);
  const open = !loading || timedOut;

  useEffect(() => {
    shopOpened = true;
    // Com a API lenta, a loja abre mesmo assim, só com as categorias.
    const t = setTimeout(() => setTimedOut(true), MAX_WAIT_MS);
    return () => clearTimeout(t);
  }, []);

  const newest = products
    .filter((p) => p.stock > 0)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, SHELF_SPOTS);
  const fillers = CATEGORIES
    .filter((c) => c !== 'All' && !newest.some((p) => p.category === c))
    .slice(0, SHELF_SPOTS - newest.length);

  return (
    <section className={`storefront ${firstVisit ? (open ? 'is-opening' : 'is-closed') : ''}`}>
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-14 items-center py-10">
        <div>
          <h1 className="font-display font-extrabold leading-[0.86] text-[clamp(3.75rem,9vw,8.5rem)] text-balance">
            A loja abriu. Pode olhar tudo.
          </h1>
          <p className="text-ink-200 text-xl mt-6 mb-8 max-w-[34ch]">
            Eletrônicos, livros, roupas e mais cinco categorias na mesma vitrine.
          </p>
          <Link to="/catalogo" className="btn btn-primary text-lg">Ver catálogo</Link>
        </div>

        <div className="grid grid-cols-4 gap-y-12 pb-12">
          {newest.map((p, i) => (
            <ShelfItem key={p.id} to={`/product/${p.id}`} label={p.name} price={p.price}
              image={p.image} category={p.category} index={i} />
          ))}
          {fillers.map((c, i) => (
            <ShelfItem key={c} to={categoryPath(c)} label={CATEGORY_PT[c]} category={c} index={newest.length + i} />
          ))}
        </div>
      </div>

      {firstVisit && <div className="shutter" aria-hidden="true"><span>Palladium</span></div>}
    </section>
  );
}
