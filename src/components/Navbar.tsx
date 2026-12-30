import { startTransition, useState, type CSSProperties } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { logout } from '../api/session';
import { useCart } from '../hooks/useCart';
import { useSession } from '../hooks/useSession';

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center min-h-[44px] font-medium underline-offset-8 decoration-2 decoration-amber-500 ${
    isActive ? 'text-cream underline' : 'text-ink-200 hover:text-cream hover:underline'
  }`;

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { username, setUsername, canEdit } = useSession();
  const { count } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    try {
      await logout();
      // O roteador troca de página em uma transição. Na mesma transição, uma tela protegida não chega a pedir login.
      startTransition(() => {
        navigate('/', { state: { notice: 'Você saiu' } });
        setUsername(null);
      });
    } catch {
      navigate('.', { state: { notice: 'Não foi possível sair. Tente de novo.' } });
    }
  };

  const links = (
    <>
      {[
        { to: '/catalogo', label: 'Catálogo' },
        { to: '/carrinho', label: count ? `Carrinho (${count})` : 'Carrinho' },
        ...(canEdit ? [{ to: '/new', label: 'Novo produto' }, { to: '/senha', label: 'Trocar senha' }] : []),
        ...(username === null ? [{ to: '/entrar', label: 'Entrar' }] : []),
      ].map(({ to, label }) => (
        <NavLink key={to} to={to} end className={linkCls} onClick={() => setMenuOpen(false)}>{label}</NavLink>
      ))}
      {username && <button onClick={handleLogout} className={linkCls({ isActive: false })}>Sair</button>}
    </>
  );

  return (
    <>
      <header className="sticky top-0 z-50 bg-ink-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link to="/" className="font-display font-extrabold text-3xl leading-none hover:text-amber-400 transition-colors">
            Palladium
          </Link>

          <nav className="hidden sm:flex gap-5 md:gap-8" aria-label="Principal">
            {links}
          </nav>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="sm:hidden p-3 -mr-3"
            aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={menuOpen}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeWidth={2}
                d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>

        {menuOpen && (
          <nav className="sm:hidden px-4 pb-3 text-lg animate-fade-in" aria-label="Principal">
            {links}
          </nav>
        )}
      </header>

      {/* Toldo: 21 faixas no computador, 11 no celular */}
      <div className="awning" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => (
          <i key={i} className={i > 10 ? 'hidden sm:block' : ''} style={{ '--i': i } as CSSProperties} />
        ))}
      </div>
    </>
  );
}
