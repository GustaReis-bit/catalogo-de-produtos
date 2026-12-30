import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { useProducts } from '../hooks/useProducts';
import { useSession } from '../hooks/useSession';

export default function CatalogPage() {
  const { products, status, refetch } = useProducts();
  const { canEdit } = useSession();

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="page-title">Catálogo de produtos</h1>
        </div>
        {canEdit && <Link
          to="/new"
          className="btn btn-primary hidden sm:inline-flex flex-none"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Adicionar produto
        </Link>}
      </div>

      <ProductList
        products={products}
        loading={status === 'loading'}
        error={status === 'error'}
        onRetry={refetch}
      />
    </main>
  );
}