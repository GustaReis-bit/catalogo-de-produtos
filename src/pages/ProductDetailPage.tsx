import { Link, useLocation, useParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import ProductDetail from '../components/ProductDetail';
import { useProduct, useProducts } from '../hooks/useProducts';
import type { Product } from '../types';

const RELATED = 4;

// ─── Esqueleto de carregamento ─────────────────────────────────────────────────

function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center" aria-label="Carregando produto">
      <div className="aspect-square shimmer-bg rounded-[3px]" />
      <div className="space-y-5">
        <div className="h-6 w-32 shimmer-bg rounded" />
        <div className="h-16 w-4/5 shimmer-bg rounded" />
        <div className="h-14 w-1/3 shimmer-bg rounded" />
        <div className="h-20 w-full shimmer-bg rounded" />
      </div>
    </div>
  );
}

// ─── Produtos relacionados ─────────────────────────────────────────────────────

function RelatedProducts({ product }: { product: Product }) {
  const { products } = useProducts();
  const others = products.filter((p) => p.id !== product.id && p.stock > 0);
  // Primeiro os da mesma categoria; o resto completa a fileira.
  const related = [
    ...others.filter((p) => p.category === product.category),
    ...others.filter((p) => p.category !== product.category),
  ].slice(0, RELATED);

  if (related.length === 0) return null;

  return (
    <section className="mt-24" aria-labelledby="relacionados">
      <h2 id="relacionados" className="font-display font-extrabold text-4xl sm:text-5xl mb-6">Veja também</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {related.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}
      </ul>
    </section>
  );
}

// ─── Página de detalhes do produto ─────────────────────────────────────────────

function ProductView({ id }: { id: string }) {
  const location = useLocation();
  const { product, status } = useProduct(id, location.state?.product);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-2 text-ink-300 mb-8" aria-label="Você está em">
        <Link to="/catalogo" className="py-2 hover:text-cream hover:underline underline-offset-4">Catálogo</Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink-200 truncate max-w-xs">{product?.name ?? 'Produto'}</span>
      </nav>

      {status === 'loading' && <DetailSkeleton />}

      {status === 'error' && (
        <div className="flex flex-col items-center py-20 text-center animate-fade-in">
          <h1 className="page-title mb-3">Não achamos este produto</h1>
          <p className="text-ink-200 text-lg mb-8">Ele pode ter sido excluído, ou a conexão falhou.</p>
          <Link to="/catalogo" className="btn btn-primary">Voltar ao catálogo</Link>
        </div>
      )}

      {status === 'success' && product && (
        <>
          <ProductDetail product={product} />
          <RelatedProducts product={product} />
        </>
      )}
    </main>
  );
}

export default function ProductDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  // A key recomeça a página ao ir de um produto para outro relacionado.
  return <ProductView key={id} id={id} />;
}
