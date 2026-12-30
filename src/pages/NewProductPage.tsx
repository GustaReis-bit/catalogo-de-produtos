import { useNavigate } from 'react-router-dom';
import ProductForm from '../components/ProductForm';

// ─── Página de novo produto ───────────────────────────────────────────────────

export default function NewProductPage() {
  const navigate = useNavigate();

  return (
    <main className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      {/* Navegação breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm text-ink-300 mb-8">
        <button onClick={() => navigate('/catalogo')} className="hover:text-cream transition-colors">
          Catálogo
        </button>
        <span>/</span>
        <span className="text-ink-200">Novo Produto</span>
      </nav>

      {/* Cabeçalho */}
      <div className="mb-8">
        <h1 className="page-title">Novo Produto</h1>
        <p className="text-ink-200 text-lg mt-3">
          Preencha os detalhes abaixo para adicionar um produto ao catálogo.
        </p>
      </div>

      {/* Divisor */}
      <div className="border-t border-ink-800 mb-8" />

      <ProductForm />
    </main>
  );
}
