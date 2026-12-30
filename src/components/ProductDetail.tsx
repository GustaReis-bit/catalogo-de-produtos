import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ProductImage from './ProductImage';
import RatingInput from './RatingInput';
import Star from './ui/Star';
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
  // Depois do voto, a média nova vem na resposta da API.
  const [voted, setVoted] = useState<Product | null>(null);
  const { rating, ratingCount } = voted ?? product;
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
          {!!rating && <span className="flex items-center gap-1.5 text-ink-200">
            <Star className="w-4 h-4 text-amber-500" />
            {rating.toLocaleString('pt-BR', { minimumFractionDigits: 1 })} em {ratingCount === 1 ? '1 avaliação' : `${ratingCount} avaliações`}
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

        <RatingInput productId={product.id} onRated={setVoted} />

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
