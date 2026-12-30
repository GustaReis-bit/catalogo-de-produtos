import { useParams } from 'react-router-dom';
import ProductForm from '../components/ProductForm';
import ProductNotFound from '../components/ProductNotFound';
import { useProduct } from '../hooks/useProducts';

function EditView({ id }: { id: string }) {
  const { product, status } = useProduct(id);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {status === 'error' ? <ProductNotFound /> : <h1 className="page-title mb-10">Editar produto</h1>}
      {status === 'loading' && <div className="h-[32rem] shimmer-bg rounded-[3px]" aria-label="Carregando produto" />}
      {status === 'success' && product && <ProductForm product={product} />}
    </main>
  );
}

export default function EditProductPage() {
  const { id = '' } = useParams();
  return <EditView key={id} id={id} />;
}
