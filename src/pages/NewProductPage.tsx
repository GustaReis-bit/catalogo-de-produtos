import ProductForm from '../components/ProductForm';

export default function NewProductPage() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="page-title mb-10">Novo produto</h1>
      <ProductForm />
    </main>
  );
}
