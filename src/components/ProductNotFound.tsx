import { Link } from 'react-router-dom';

export default function ProductNotFound() {
  return (
    <div className="flex flex-col items-center py-20 text-center animate-fade-in">
      <h1 className="page-title mb-3">Não achamos este produto</h1>
      <p className="text-ink-200 text-lg mb-8">Ele pode ter sido excluído, ou a conexão falhou.</p>
      <Link to="/catalogo" className="btn btn-primary">Voltar ao catálogo</Link>
    </div>
  );
}
