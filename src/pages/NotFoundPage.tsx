import { Link } from 'react-router-dom';

// ─── Página 404 ───────────────────────────────────────────────────────────────

export default function NotFoundPage() {
  return (
    <main className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center animate-fade-in">
      <h1 className="page-title mb-3">Página não encontrada</h1>
      <p className="text-ink-200 text-lg mb-8">O endereço não existe ou mudou de lugar.</p>
      <Link to="/catalogo" className="btn btn-primary">Voltar ao catálogo</Link>
    </main>
  );
}
