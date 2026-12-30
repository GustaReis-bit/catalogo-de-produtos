import { Link } from 'react-router-dom';
import { useSession } from '../hooks/useSession';

export default function Footer() {
  const { canEdit } = useSession();

  return (
    <footer className="mt-16 border-t-[12px] border-ink-700 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-ink-200">
        <nav className="flex gap-6" aria-label="Rodapé">
          <Link to="/catalogo" className="py-2 hover:text-cream hover:underline underline-offset-4">Catálogo</Link>
          {canEdit && <Link to="/new" className="py-2 hover:text-cream hover:underline underline-offset-4">Novo produto</Link>}
        </nav>
        <span>Palladium, {new Date().getFullYear()}</span>
      </div>
      <p aria-hidden="true"
        className="font-display font-extrabold text-center text-ink-900 leading-[0.75] text-[27vw] -mb-[3vw] mt-6 select-none">
        Palladium
      </p>
    </footer>
  );
}
