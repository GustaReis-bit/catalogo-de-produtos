import { Link } from 'react-router-dom';

// ─── Página 404: a loja de porta fechada ──────────────────────────────────────

export default function NotFoundPage() {
  return (
    <main className="closed-store">
      <div className="shutter" aria-hidden="true"><span>404</span></div>
      <div className="closed-sign">
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-none mb-3">Esta porta não abre</h1>
        <p className="text-lg mb-6">O endereço não existe ou mudou de lugar.</p>
        <Link to="/catalogo" className="btn bg-ink-950 text-cream hover:bg-ink-800">Ir ao catálogo</Link>
      </div>
    </main>
  );
}
