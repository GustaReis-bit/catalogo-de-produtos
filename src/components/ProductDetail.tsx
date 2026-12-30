import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteProduct } from '../api/products';
import { CATEGORY_PT } from '../types';
import type { Product } from '../types';

interface Props {
  product: Product;
}

// ─── Detalhes do produto ──────────────────────────────────────────────────────

export default function ProductDetail({ product }: Props) {
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Handle para confirmação e exclusão do produto.
  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setDeleting(true);

    try {
      await deleteProduct(product.id);
      navigate('/catalogo', { state: { deleted: product.name } });
    } catch {
      setDeleting(false);
      setConfirmDelete(false);
    }
  };

  const stockLabel =
    product.stock === 0
      ? {
        text: 'Sem Estoque',
        cls: 'bg-red-950 text-red-200 border-red-800',
      }
      : product.stock <= 5
        ? {
          text: `Estoque Baixo — Restam ${product.stock}`,
          cls: 'bg-amber-950 text-amber-200 border-amber-800',
        }
        : {
          text: `Em Estoque (${product.stock})`,
          cls: 'bg-green-950 text-green-200 border-green-800',
        };

  return (
    <div
      className="animate-fade-up"
      style={{ animationDelay: '0s', opacity: 0 }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        {/* Imagem */}
        <div className="rounded-[3px] overflow-hidden bg-ink-900 aspect-square lg:aspect-auto">
          <img
            src={
              product.image ||
              `https://picsum.photos/seed/${product.id}/600/600`
            }
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                `https://picsum.photos/seed/${product.id}/600/600`;
            }}
          />
        </div>

        {/* Informações */}
        <div className="flex flex-col">
          {/* Categoria + avaliação */}
          <div className="flex items-center gap-3 mb-3">
            <span className="px-2.5 py-0.5 bg-cream text-ink-950 text-sm font-medium rounded-[3px]">
              {CATEGORY_PT[product.category] ?? product.category}
            </span>

            <div className="flex items-center gap-1">
              <svg
                className="w-3.5 h-3.5 text-amber-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>

              <span className="text-xs text-ink-300">
                {(product.rating || 4.0).toFixed(1)} avaliação
              </span>
            </div>
          </div>

          {/* Nome */}
          <h1 className="page-title mb-4">
            {product.name}
          </h1>

          {/* Preço */}
          <p className="font-display text-5xl font-bold text-amber-400 mb-5">
            R$ {Number(product.price).toFixed(2)}
          </p>

          {/* Indicador de estoque */}
          <span
            className={`self-start px-3 py-1 rounded-[3px] text-sm border font-medium mb-5 ${stockLabel.cls}`}
          >
            {stockLabel.text}
          </span>

          {/* Descrição */}
          <div className="border-t border-ink-800 pt-5 mb-6">
            <h2 className="font-semibold text-ink-300 mb-2">
              Descrição
            </h2>

            <p className="text-ink-200 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Metadados */}
          <div className="border-t border-ink-800 pt-5 mb-8">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-ink-300 text-sm mb-0.5">
                  ID
                </dt>

                <dd className=" text-ink-200">
                  #{product.id}
                </dd>
              </div>

              <div>
                <dt className="text-ink-300 text-sm mb-0.5">
                  Adicionado em
                </dt>

                <dd className="text-ink-200">
                  {product.createdAt
                    ? new Date(product.createdAt).toLocaleDateString(
                      'pt-BR',
                      {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      }
                    )
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* Ações */}
          <div className="flex flex-col sm:flex-row gap-3 mt-auto">
            <button
              onClick={() => navigate('/catalogo')}
              className="btn btn-outline flex-1"
            >
              Voltar ao catálogo
            </button>

            <button
              onClick={() => navigate(`/edit/${product.id}`)}
              className="btn btn-primary flex-1"
            >
              Editar Produto
            </button>
            
            <button
              onClick={handleDelete}
              disabled={deleting}
              className={`btn btn-danger flex-1 ${confirmDelete ? 'bg-red-700 !border-red-700 !text-white' : ''}`}
            >
              {deleting
                ? 'Excluindo...'
                : confirmDelete
                  ? 'Confirmar Exclusão'
                  : 'Excluir Produto'}
            </button>
          </div>

          {confirmDelete && !deleting && (
            <p className="text-sm text-red-300 mt-3 text-center animate-fade-in">
              Clique novamente para excluir permanentemente o produto.
              <button
                onClick={() => setConfirmDelete(false)}
                className="underline ml-1"
              >
                Cancelar
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}