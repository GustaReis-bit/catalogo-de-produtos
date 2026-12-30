import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { isUnauthorized, login } from '../api/session';
import { useSession } from '../hooks/useSession';

// ─── Login: a porta da loja, que sobe para quem é da equipe ───────────────────

export default function LoginPage() {
  const { canEdit, setUsername } = useSession();
  const navigate = useNavigate();
  const from: string = useLocation().state?.from ?? '/catalogo';
  const [sending, setSending] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = String(form.get('username'));
    setSending(true);
    setError('');

    try {
      await login(username, String(form.get('password')));
      setOpening(true);
      setUsername(username);
      // Tempo de a porta subir. Não usa animationend, que não dispara com a aba fora de vista.
      setTimeout(() => navigate(from, { replace: true }), 1000);
    } catch (err) {
      setError(isAxiosError(err) && err.response?.status === 429 ? 'Muitas tentativas. Espere 15 minutos e tente de novo.'
        : isUnauthorized(err) ? 'Usuário ou senha não conferem.' : 'Não foi possível entrar. Confira a conexão e tente de novo.');
      setSending(false);
    }
  };

  if (canEdit && !opening) return <Navigate to={from} replace />;

  return (
    <main className={`closed-store ${opening ? 'is-opening' : ''}`}>
      <div className="shutter" aria-hidden="true"><span style={{ fontSize: 'clamp(7rem, 30vw, 28rem)' }}>Equipe</span></div>

      <form onSubmit={handleSubmit} className="closed-sign w-full">
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-none mb-6">Entrada da equipe</h1>
        <div className="space-y-4 text-left">
          <div>
            <label htmlFor="username" className="block font-medium mb-1.5">Usuário</label>
            <input id="username" name="username" required autoComplete="username" autoCapitalize="none"
              className="field !bg-white !border-ink-700" />
          </div>
          <div>
            <label htmlFor="password" className="block font-medium mb-1.5">Senha</label>
            <input id="password" name="password" type="password" required autoComplete="current-password"
              className="field !bg-white !border-ink-700" />
          </div>
        </div>
        <p role="alert" className="min-h-[1.5rem] my-3 font-medium text-red-700">{error}</p>
        <button type="submit" disabled={sending} className="btn bg-ink-950 text-cream hover:bg-ink-800 w-full">
          {sending ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
