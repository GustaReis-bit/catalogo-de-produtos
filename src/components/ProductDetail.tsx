import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductImage from './ProductImage';
import { deleteProduct } from '../api/products';
import { isUnauthorized } from '../api/session';
import { setQuantity, useCart } from '../hooks/useCart';
import { useSession } from '../hooks/useSession';
import { useExpandingPhoto } from '../hooks/useExpandingPhoto';
import { CATEGORY_PT, categoryPath } from '../types';
import type { Product } from '../types';

interface Props {
  product: Product;
}

function stockLabel(stock: number) {
  if (stock === 0) return { text: 'Sem estoque', cls: 'bg-red-950 text-red-200 border-red-800' };
  if (stock <= 5) {
    return {
      text: stock === 1 ? 'Resta só 1' : `Restam só ${stock}`,
      cls: 'bg-amber-950 text-amber-200 border-amber-800',
    };
  }
  return { text: `${stock} em estoque`, cls: 'bg-green-950 text-green-200 border-green-800' };
}

// ─── Detalhes do produto ──────────────────────────────────────────────────────

export default function ProductDetail({ product }: Props) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const { canEdit } = useSession();
  const photoRef = useRef<HTMLDivElement>(null);
  useExpandingPhoto(photoRef, product.id);

  // O primeiro clique pede confirmação; o segundo exclui.
  const handleDelete = async () => {
    setDeleteError('');
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);

    try {
      await deleteProduct(product.id);
      navigate('/catalogo', { state: { notice: `"${product.name}" foi excluído` } });
    } catch (err) {
      setDeleting(false);
      setConfirmDelete(false);
      setDeleteError(isUnauthorized(err)
        ? 'Sua sessão terminou. Entre de novo para excluir.'
        : 'Não foi possível excluir. Confira a conexão e tente de novo.');
    }
  };

  const stock = stockLabel(product.stock);
  const inCart = useCart().cart[product.id] ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
      <div className="product-stage">
        <div ref={photoRef} className="relative z-10 aspect-square overflow-hidden rounded-t-[3px] bg-ink-900">
          <ProductImage
            image={product.image}
            category={product.category}
            alt={product.name}
            className="w-full h-full object-cover"
            artClassName="w-full h-full p-16"
          />
        </div>
      </div>

      <div className="product-info">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Link to={categoryPath(product.category)}
            className="px-2.5 py-0.5 bg-cream text-ink-950 font-medium rounded-[3px] hover:bg-amber-500 transition-colors">
            {CATEGORY_PT[product.category] ?? product.category}
          </Link>
          {!!product.rating && <span className="flex items-center gap-1.5 text-ink-200">
            <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            {product.rating.toFixed(1)} de avaliação
          </span>}
        </div>

        <h1 className="page-title break-words mb-6">{product.name}</h1>

        <div className="flex flex-wrap items-center gap-5 mb-6">
          <span className="font-display font-extrabold text-5xl leading-none px-4 py-2 rounded-[3px] bg-cream text-ink-950 -rotate-2">
            {Number(product.price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
          </span>
          <span className={`px-3 py-1 rounded-[3px] border font-medium ${stock.cls}`}>{stock.text}</span>
        </div>

        <p className="text-ink-200 text-lg leading-relaxed break-words max-w-[60ch] mb-6">{product.description}</p>

        <p className="text-ink-300 mb-8">
          Produto #{product.id}
          {product.createdAt &&
            `, adicionado em ${new Date(product.createdAt).toLocaleDateString('pt-BR', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}`}
        </p>

        {product.stock > 0 && <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <button onClick={() => setQuantity(product.id, inCart + 1)} disabled={inCart >= product.stock}
            className="btn btn-primary flex-1">
            {inCart ? 'Colocar mais um' : 'Colocar no carrinho'}
          </button>
          <span role="status" className="flex flex-1 empty:hidden">
            {inCart > 0 && <Link to="/carrinho" className="btn btn-outline flex-1">Ver carrinho ({inCart} deste)</Link>}
          </span>
        </div>}

        {canEdit && <div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link to={`/edit/${product.id}`} className="btn btn-outline flex-1">Editar produto</Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className={`btn btn-danger flex-1 ${confirmDelete ? 'bg-red-700 !border-red-700 !text-white' : ''}`}
            >
              {deleting ? 'Excluindo...' : confirmDelete ? 'Confirmar exclusão' : 'Excluir produto'}
            </button>
          </div>

          <p className="text-red-300 mt-3 min-h-[1.5em]" role="status">
            {deleteError}
            {confirmDelete && !deleting && (
              <>
                Clique de novo para excluir para sempre.
                <button onClick={() => setConfirmDelete(false)} className="underline ml-2 text-cream">Cancelar</button>
              </>
            )}
          </p>
        </div>}
      </div>
    </div>
  );
}
