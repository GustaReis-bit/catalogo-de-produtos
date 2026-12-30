import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import ProductList from '../components/ProductList';
import { useProducts } from '../hooks/useProducts';

export default function CatalogPage() {
  const { products, status, error, refetch } = useProducts();
  const location = useLocation();
  const navigate = useNavigate();
  const deleted: string | undefined = location.state?.deleted;

  // O aviso vive no estado da rota: ao limpar, ele some e não volta ao recarregar a página.
  useEffect(() => {
    if (!deleted) return;
    const t = setTimeout(() => navigate('.', { replace: true, state: null }), 3500);
    return () => clearTimeout(t);
  }, [deleted, navigate]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="page-title">Catálogo de produtos</h1>
        </div>
        <Link
          to="/new"
          className="btn btn-primary hidden sm:inline-flex flex-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Adicionar produto
        </Link>
      </div>

      <ProductList
        products={products}
        loading={status === 'loading'}
        error={error}
        onRetry={refetch}
      />

      {deleted && (
        <div role="status" className="fixed bottom-6 right-6 left-6 sm:left-auto bg-amber-500 text-ink-950 font-semibold px-5 py-3
                        rounded-[3px] shadow-lg animate-fade-up z-50">
          "{deleted}" foi removido
        </div>
      )}
    </main>
  );
}