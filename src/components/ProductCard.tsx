import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from './ProductImage';
import Star from './ui/Star';
import { rememberPhoto } from '../hooks/useExpandingPhoto';
import { CATEGORY_PT } from '../types';
import type { Product } from '../types';

interface Props {
  product: Product;
}

// ─── Avaliação por estrelas ───────────────────────────────────────────────────

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`w-3.5 h-3.5 ${
            star <= Math.round(rating)
              ? 'text-amber-500'
              : 'text-ink-700'
          }`}
        />
      ))}

      <span className="text-xs text-ink-300 ml-0.5">
        {rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} ({count})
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
          ? <StarRating rating={product.rating} count={product.ratingCount} />
          : <p className="text-ink-300 text-sm">Ainda sem avaliações</p>}
      </div>
    </Link>
  );
}
