import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import { rememberPhoto } from '../hooks/useExpandingPhoto';
import { CATEGORY_PT } from '../types';
import type { Product } from '../types';

interface Props {
  product: Product;
}

// ─── Avaliação por estrelas ───────────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.round(rating)
              ? 'text-amber-500'
              : 'text-ink-700'
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}

      <span className="text-xs text-ink-300 ml-0.5">
        {rating.toFixed(1)}
      </span>
    </div>
  );
}

// ─── Cartão de produto ─────────────────────────────────────────────────────────

/** Posição do mouse no cartão, de 0 a 1; o CSS usa para inclinar e mover a luz. */
function followPointer(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return;
  const box = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', String((e.clientX - box.left) / box.width));
  e.currentTarget.style.setProperty('--y', String((e.clientY - box.top) / box.height));
}

export default function ProductCard({ product }: Props) {
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <Link
      to={`/product/${product.id}`}
      state={{ product }}
      className="product-card group"
      onPointerMove={followPointer}
      onClick={(e) => rememberPhoto(product.id, e.currentTarget.querySelector('[data-photo]'))}
    >
      <div className="relative">
        <div data-photo className="relative aspect-[4/3] overflow-hidden rounded-t-[3px] bg-ink-900">
          <ProductImage
            image={product.image}
            category={product.category}
            alt=""
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            artClassName="w-full h-full p-6"
          />
          <div className="product-card-light" />

          {product.stock === 0 && (
            <div className="absolute inset-0 bg-ink-950/60 flex items-center justify-center">
              <span className="bg-cream text-ink-950 font-semibold px-3 py-1">Sem estoque</span>
            </div>
          )}

          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-cream text-ink-950 text-sm font-medium rounded-[3px]">
            {CATEGORY_PT[product.category] || product.category}
          </span>

          {isLowStock && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-amber-500 text-ink-950 text-sm font-semibold rounded-[3px]">
              Restam {product.stock}
            </span>
          )}
        </div>

        {/* A key refaz a etiqueta quando o preço muda, e ela balança na prévia do formulário. */}
        <span key={product.price} className="price-tag">
          {Number(product.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </span>
      </div>

      <div className="p-4 pt-8">
        <h3 className="font-display font-bold text-2xl leading-tight mb-1 group-hover:text-amber-400 transition-colors line-clamp-1">
          {product.name}
        </h3>
        <p className="text-ink-300 text-[15px] leading-relaxed line-clamp-2 min-h-[3.25em] mb-3">
          {product.description}
        </p>
        {product.rating
          ? <StarRating rating={product.rating} />
          : <p className="text-ink-300 text-sm">Ainda sem avaliações</p>}
      </div>
    </Link>
  );
}
